# My Dream Team 🏏

A production-grade **fantasy cricket team generator and lineup optimizer** (a Dream11-style
optimizer). It generates, validates, ranks, manages, and exports legal fantasy teams from a
**confirmed Playing XI** using user-defined constraints and a constraint-solving engine.

> ⚠️ **What this project does _not_ do:** It never logs into third-party fantasy platforms and
> never submits teams automatically. It is a decision-support / optimization tool only.

---

## ✨ Features

- **Match dashboard** — teams, venue, toss, match type (e.g. _India vs Australia_).
- **Playing XI only** — generates from exactly 22 confirmed players (11 per team, no substitutes).
- **Legal team generation** — exactly 11 players, credits ≤ 100, role bounds (WK/BAT/AR/BOWL 1–8),
  team split (1–10 per side).
- **Custom filters** — per-role min/max, per-team min/max, credit range, selection % window,
  differential %, locked players, excluded players.
- **Captain / Vice-Captain** — every legal XI can expand into every valid (C, VC) pair (C = 2×,
  VC = 1.5×, C ≠ VC).
- **Constraint-based optimization** — backtracking + constraint propagation + early pruning +
  dead-state memoization (no brute force), with streaming results and worker-based parallelism.
- **Team similarity control** — cap the maximum common players between any two teams.
- **Team diversity** — Safe, Balanced, Differential, Grand League, High Risk, Low Risk buckets.
- **Scoring & ranking** — projected points, C/VC multipliers, recent form, ownership, differential,
  batting position, bowling opportunity, venue bias.
- **Team preview** — captain, vice-captain, credits, projected points, roles, split, common /
  differential players.
- **Search** — by captain, vice-captain, player, credit, projected score.
- **Export** — CSV, Excel, JSON, PDF.
- **Performance** — designed for 100,000+ generated teams via pagination, lazy loading, streaming
  and background workers.
- **Security** — JWT auth, rate limiting, audit logs, Helmet, input validation.

---

## 🧱 Tech Stack

| Layer           | Technology                                    |
| --------------- | --------------------------------------------- |
| Frontend        | Next.js 14, React 18, TailwindCSS, TypeScript |
| Backend         | Node.js, Express, TypeScript                  |
| Database        | PostgreSQL                                    |
| ORM             | Prisma                                        |
| Background jobs | BullMQ                                        |
| Cache / queue   | Redis                                         |
| Charts          | Recharts                                      |

---

## 🗂 Monorepo Layout

```
my-dream-team/
├── backend/     # Express API, generation engine, workers, Prisma
├── frontend/    # Next.js dashboard
├── docs/        # Architecture, API, ER diagram, deployment
└── docker-compose.yml
```

See [docs/FOLDER_STRUCTURE.md](docs/FOLDER_STRUCTURE.md) for the full tree.

---

## 🚀 Quick Start (Docker)

```bash
cp .env.example .env
docker compose up -d --build
# Seed the demo India vs Australia match (one-off):
docker compose exec backend npx prisma db seed
```

- API: http://localhost:4000 (health: `/health`)
- Web: http://localhost:3000
- Demo login: `admin@mydreamteam.dev` / `Password123!`

## 🛠 Quick Start (local dev)

Prerequisites: Node 20+, a running PostgreSQL and Redis.

```bash
# 1. Install
npm install

# 2. Configure backend
cp backend/.env.example backend/.env   # edit DATABASE_URL / REDIS_URL / JWT_SECRET
cp frontend/.env.example frontend/.env

# 3. Database
npm run prisma:generate
npm run prisma:migrate      # or: npm run -w backend prisma:deploy
npm run prisma:seed

# 4. Run everything (API + worker + web)
npm run dev
```

Full details in [docs/INSTALLATION.md](docs/INSTALLATION.md).

---

## 🔌 API Overview

| Method | Endpoint                | Description                               |
| ------ | ----------------------- | ----------------------------------------- |
| POST   | `/api/generate`         | Generate teams (inline or async job)      |
| POST   | `/api/filter`           | Filter/paginate a job's teams             |
| POST   | `/api/export`           | Export a job's teams (csv/excel/json/pdf) |
| GET    | `/api/matches`          | List matches                              |
| GET    | `/api/players?matchId=` | List a match's Playing XI                 |
| GET    | `/api/teams?jobId=`     | Paginated generated teams                 |

Full reference (with request/response bodies): [docs/API.md](docs/API.md).

---

## 🧠 How the Engine Works

The generator is a pure-TypeScript module with no external dependencies
(`backend/src/engine`). It uses:

1. **Eligible pool construction** — apply excludes, the selection-% window, and always keep locks.
2. **Feasibility check** — reject impossible requests up front (role supply, credit lower bound…).
3. **Backtracking search** — locked players are pre-committed; the search fills remaining slots.
4. **Constraint propagation** — role/team supply and slot accounting prune dead branches early.
5. **Bound pruning** — credit lower/upper bounds via sorted suffix sums.
6. **Dead-state memoization** — provably-infeasible aggregate states are cached and skipped.
7. **Similarity diversity** — a rolling guard enforces the max-common-players ceiling.
8. **Captaincy + scoring + classification** — each XI is scored, categorised, and ranked.

Read more in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## 🧪 Tests

```bash
npm test          # runs backend engine unit tests (Jest + ts-jest)
```

The engine ships with unit tests covering constraints, scoring, similarity, diversity and the
end-to-end generator (legality, ranking, locks/excludes, similarity ceiling, C≠VC, infeasibility).

---

## 📄 Documentation

- [Installation Guide](docs/INSTALLATION.md)
- [API Documentation](docs/API.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database ER Diagram](docs/ER_DIAGRAM.md)
- [Folder Structure](docs/FOLDER_STRUCTURE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

---

## 📜 License

MIT
