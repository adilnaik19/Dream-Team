# Folder Structure

```
my-dream-team/
├── package.json                 # npm workspaces root, dev/build/test scripts
├── tsconfig.base.json           # shared TS compiler options
├── docker-compose.yml           # postgres, redis, backend, worker, frontend
├── .env.example                 # compose env template
├── README.md
├── docs/
│   ├── INSTALLATION.md
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── ER_DIAGRAM.md
│   ├── FOLDER_STRUCTURE.md
│   └── DEPLOYMENT.md
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── jest.config.js
│   ├── Dockerfile
│   ├── .env.example
│   ├── prisma/
│   │   ├── schema.prisma        # data model (users, matches, players, jobs, teams, audit)
│   │   └── seed.ts              # India vs Australia demo (22 players) + users
│   └── src/
│       ├── index.ts             # server bootstrap
│       ├── app.ts               # express app (helmet, cors, compression, routes)
│       ├── config/              # env (zod), logger (pino), prisma, redis
│       ├── engine/              # PURE generation engine (no external deps)
│       │   ├── types.ts
│       │   ├── constraints.ts
│       │   ├── generator.ts     # backtracking + propagation + pruning + memo
│       │   ├── scoring.ts
│       │   ├── similarity.ts
│       │   ├── diversity.ts
│       │   ├── captain.ts
│       │   ├── index.ts         # generateTeams orchestrator
│       │   └── __tests__/       # jest unit tests + fixtures
│       ├── middleware/          # auth, validate, error, audit, rateLimit
│       ├── repositories/        # repository pattern over Prisma
│       ├── services/            # auth, match, generation, export, stats
│       ├── controllers/         # thin HTTP handlers
│       ├── routes/              # /auth /matches /players /generate /filter /teams /export
│       ├── exporters/           # csv, json, excel, pdf (streaming)
│       ├── mappers/             # Player→Engine, GeneratedTeam→Prisma
│       ├── schemas/             # zod request schemas
│       ├── queues/              # BullMQ producer
│       ├── workers/             # BullMQ consumer (generation)
│       ├── utils/               # errors, token, pagination, asyncHandler
│       └── types/               # express Request augmentation
│
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── next.config.js           # standalone output
    ├── tailwind.config.ts       # dark theme palette
    ├── postcss.config.js
    ├── Dockerfile
    ├── .env.example
    ├── public/
    └── src/
        ├── app/
        │   ├── layout.tsx       # AuthProvider + global styles
        │   ├── page.tsx         # dashboard (login gate → generator)
        │   └── globals.css      # Tailwind + component classes
        ├── components/
        │   ├── AuthProvider.tsx
        │   ├── LoginGate.tsx
        │   ├── Navbar.tsx
        │   ├── MatchHeader.tsx
        │   ├── FilterPanel.tsx
        │   ├── PlayerPool.tsx
        │   ├── TeamCard.tsx
        │   ├── TeamGrid.tsx
        │   ├── Charts.tsx
        │   ├── ExportButtons.tsx
        │   └── ui/              # StatCard, Badges
        └── lib/                 # api client, types, formatting
```

## Conventions

- **TypeScript everywhere**, strict mode.
- **Modular architecture** with a clear boundary between HTTP, services, repositories and the
  dependency-free engine.
- **Repository pattern** isolates all database access.
- **Reusable UI components** under `frontend/src/components`.
- **Prisma migrations** manage schema evolution.
