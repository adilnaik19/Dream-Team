# Architecture

## System Overview

```mermaid
flowchart LR
  subgraph Client
    Web["Next.js Web App<br/>(dashboard, filters, charts)"]
  end

  subgraph API["Express API (Node + TS)"]
    R["Routes"] --> MW["Middleware<br/>(JWT, rate-limit, validate, audit)"]
    MW --> C["Controllers"]
    C --> S["Services"]
    S --> ENG["Generation Engine<br/>(pure TS)"]
    S --> REPO["Repositories<br/>(Prisma)"]
  end

  subgraph Workers["BullMQ Workers"]
    W["Generation Worker"] --> S
  end

  subgraph Data
    PG[("PostgreSQL")]
    RD[("Redis")]
  end

  Web -->|"REST /api"| R
  REPO --> PG
  S -->|"enqueue job"| RD
  RD --> W
  MW -. rate-limit .-> RD
```

## Request Flows

### Inline generation (`async: false`)

```mermaid
sequenceDiagram
  participant U as Web
  participant A as API
  participant E as Engine
  U->>A: POST /api/generate (config)
  A->>A: authenticate + validate
  A->>E: generateTeams(players, config)
  E-->>A: ranked teams + stats
  A-->>U: 200 { teams, totalExplored, elapsedMs }
```

### Async generation (`async: true`)

```mermaid
sequenceDiagram
  participant U as Web
  participant A as API
  participant Q as Redis/BullMQ
  participant W as Worker
  participant DB as PostgreSQL
  U->>A: POST /api/generate (async=true)
  A->>DB: create GenerationJob (PENDING)
  A->>Q: enqueue(jobId)
  A-->>U: 202 { jobId }
  W->>Q: consume(jobId)
  W->>W: generateTeams(...) + batch insert
  W->>DB: FantasyTeam rows + job COMPLETED
  U->>A: GET /api/teams?jobId (poll / paginate)
```

## The Generation Engine

Location: `backend/src/engine/` — a **pure-TypeScript** module (no Prisma/Express) so it is unit
testable and safe to run in worker threads.

| File             | Responsibility                                                       |
| ---------------- | -------------------------------------------------------------------- |
| `types.ts`       | Engine domain types & defaults                                       |
| `constraints.ts` | Config normalization, eligible-pool build, feasibility, validation   |
| `generator.ts`   | Backtracking search + propagation + pruning + dead-state memoization |
| `scoring.ts`     | Composite team scoring (C 2× / VC 1.5×, form, ownership, venue…)     |
| `similarity.ts`  | Fingerprints + rolling similarity/diversity guard                    |
| `diversity.ts`   | Category classification (Safe/Balanced/Differential/…)               |
| `captain.ts`     | Legal (C, VC) pair generation                                        |
| `index.ts`       | `generateTeams` orchestrator + `EngineError`                         |

### Algorithm (no brute force)

1. **Pool** — drop excluded players, apply the selection-% window, always keep locks.
2. **Feasibility** — reject impossible requests (role supply, min/max sums, credit lower bound).
3. **Pre-commit locks** — locked players seed the search state; only remaining slots are searched.
4. **Backtracking** — DFS with include/skip branches over players sorted by projected points.
5. **Constraint propagation** — per node, verify role/team minima are still reachable from the
   suffix and that maxima leave enough headroom.
6. **Bound pruning** — precomputed sorted suffix credit sums give a tight credit lower bound;
   maxima are enforced on the way down.
7. **Memoization** — fully-explored aggregate states that yield zero completions are cached as
   "dead" and skipped when reached via a different subset ordering.
8. **Streaming** — legal XIs are emitted through a callback so 100k+ teams never fully materialize.
9. **Diversity guard** — rejects teams sharing more than `maxCommonPlayers` with any accepted team.
10. **Captaincy + scoring** — best pair (or every legal pair when `expandCaptaincy`), then score,
    classify and rank.

### Performance strategy for 100k+ teams

- Streaming callback + batched DB inserts (`skipDuplicates` on `(jobId, fingerprint)`).
- Background workers (BullMQ) with configurable concurrency for parallelism.
- Cursor-based streaming reads for export; pagination + lazy "load more" in the UI.
- Node/explore safety caps to bound worst-case runtime.

## Layering (backend)

```
routes → middleware → controllers → services → { engine, repositories → Prisma → PostgreSQL }
```

- **Controllers** are thin (HTTP in/out only).
- **Services** hold orchestration/business logic.
- **Repositories** encapsulate all Prisma access (repository pattern).
- **Engine** is dependency-free domain logic.
