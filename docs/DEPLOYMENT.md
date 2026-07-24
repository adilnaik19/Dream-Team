# Deployment Guide

## 1. Container images

Both services build to small, production-ready images.

```bash
docker build -t mydreamteam-backend ./backend
docker build -t mydreamteam-frontend ./frontend
```

- Backend: multi-stage build → compiled `dist/` + Prisma client, runs `node dist/index.js`.
- Frontend: Next.js **standalone** output → `node server.js`.

## 2. Environment variables

### Backend

| Variable                        | Required | Default                  | Notes                              |
| ------------------------------- | -------- | ------------------------ | ---------------------------------- |
| `NODE_ENV`                      | no       | `development`            | Use `production` in prod           |
| `PORT`                          | no       | `4000`                   |                                    |
| `DATABASE_URL`                  | **yes**  | —                        | PostgreSQL connection string       |
| `REDIS_URL`                     | no       | `redis://localhost:6379` | BullMQ + rate limiting             |
| `JWT_SECRET`                    | **yes**  | —                        | ≥ 8 chars; use a long random value |
| `JWT_EXPIRES_IN`                | no       | `1d`                     |                                    |
| `CORS_ORIGIN`                   | no       | `http://localhost:3000`  | Comma-separated origins allowed    |
| `RATE_LIMIT_WINDOW_MS`          | no       | `60000`                  |                                    |
| `RATE_LIMIT_MAX`                | no       | `120`                    |                                    |
| `MAX_TEAMS_PER_REQUEST`         | no       | `100000`                 |                                    |
| `GENERATION_WORKER_CONCURRENCY` | no       | `4`                      | Worker parallelism                 |

### Frontend

| Variable              | Required | Notes                         |
| --------------------- | -------- | ----------------------------- |
| `NEXT_PUBLIC_API_URL` | **yes**  | Public URL of the backend API |

## 3. Database migrations

Commit real migration files and run them on deploy:

```bash
# during development, create a migration:
npm run -w backend prisma:migrate

# in CI/CD or on the server, apply committed migrations:
npm run -w backend prisma:deploy      # prisma migrate deploy
```

The bundled `docker-compose.yml` uses `prisma db push` for a zero-config bootstrap. For production,
switch that command to `prisma migrate deploy` once migration files exist.

## 4. Running with Docker Compose

```bash
cp .env.example .env      # set a strong JWT_SECRET and DB credentials
docker compose up -d --build
docker compose exec backend npx prisma db seed   # optional demo data
```

Services: `postgres`, `redis`, `backend` (API), `worker` (BullMQ), `frontend`.

## 5. Scaling

- **API** is stateless → run multiple replicas behind a load balancer.
- **Workers** scale horizontally; increase `GENERATION_WORKER_CONCURRENCY` or add replicas of the
  `worker` service to parallelize large generation jobs.
- **PostgreSQL**: add read replicas for heavy team browsing; the schema is indexed for
  `(jobId, score)` pagination.
- **Redis**: use a managed/HA Redis for the queue in production.

## 6. Health & observability

- Liveness/readiness: `GET /health` on the API.
- Structured logs via **pino** (JSON in production).
- **Audit logs** persist state-changing actions (generate, export) with user, IP and metadata.

## 7. Security checklist

- [ ] Strong, rotated `JWT_SECRET`.
- [ ] Restrict `CORS_ORIGIN` to known web origins.
- [ ] Enable TLS termination at the load balancer / ingress.
- [ ] Encrypt the database at rest (managed Postgres encryption or disk-level) and in transit
      (`sslmode=require` in `DATABASE_URL`).
- [ ] Keep rate limits enabled; tune per environment.
- [ ] Run behind a WAF / reverse proxy.

## 8. CI/CD readiness

Suggested pipeline stages:

1. `npm ci`
2. `npm run lint`
3. `npm test` (engine unit tests)
4. `npm run build`
5. Build & push Docker images
6. `prisma migrate deploy`
7. Rolling deploy of API, worker and frontend

```

```
