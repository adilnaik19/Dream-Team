# Installation Guide

## Prerequisites

- **Node.js** 20 or newer
- **PostgreSQL** 14+
- **Redis** 6+
- npm 9+ (workspaces)
- Optional: Docker + Docker Compose

---

## Option A — Docker Compose (recommended)

This runs PostgreSQL, Redis, the API, a background worker, and the web app.

```bash
cp .env.example .env
# edit JWT_SECRET (and any other values) in .env

docker compose up -d --build
```

Seed the demo match (India vs Australia, 22 players) once the stack is healthy:

```bash
docker compose exec backend npx prisma db seed
```

| Service  | URL / Port            |
| -------- | --------------------- |
| Web app  | http://localhost:3000 |
| API      | http://localhost:4000 |
| Postgres | localhost:5432        |
| Redis    | localhost:6379        |

Tear down:

```bash
docker compose down          # keep data
docker compose down -v       # also remove volumes
```

---

## Option B — Local development

### 1. Install dependencies

```bash
npm install
```

This installs both workspaces (`backend`, `frontend`).

### 2. Provision PostgreSQL and Redis

Either use your own instances or start just the infra with Docker:

```bash
docker compose up -d postgres redis
```

### 3. Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env`:

```
DATABASE_URL="postgresql://dreamteam:dreamteam@localhost:5432/dreamteam?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="a-long-random-secret"
```

### 4. Initialize the database

```bash
npm run prisma:generate      # generate the Prisma client
npm run prisma:migrate       # create tables (dev migration)
npm run prisma:seed          # load the demo match + users
```

> First-time projects have no migration files yet. `prisma migrate dev` will create the initial
> migration for you. Alternatively use `npm run -w backend prisma db push` to sync the schema
> without migration files.

### 5. Run

Run everything (API + worker + web) concurrently:

```bash
npm run dev
```

Or run pieces individually:

```bash
npm run dev -w backend          # API on :4000
npm run dev:worker -w backend   # BullMQ worker
npm run dev -w frontend         # web on :3000
```

---

## Demo credentials

After seeding:

- **Admin:** `admin@mydreamteam.dev` / `Password123!`
- **User:** `user@mydreamteam.dev` / `Password123!`

---

## Troubleshooting

| Symptom                             | Fix                                                                |
| ----------------------------------- | ------------------------------------------------------------------ |
| `Invalid environment configuration` | Ensure `DATABASE_URL` and `JWT_SECRET` (≥ 8 chars) are set.        |
| API cannot connect to Redis         | Check `REDIS_URL` and that Redis is running.                       |
| `PrismaClientInitializationError`   | Run `npm run prisma:generate` and verify `DATABASE_URL`.           |
| Web shows "Failed to load matches"  | Confirm the API is running and `NEXT_PUBLIC_API_URL` points to it. |
| CORS errors in the browser          | Set `CORS_ORIGIN` in `backend/.env` to the web origin.             |
