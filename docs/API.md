# API Documentation

Base URL: `http://localhost:4000/api`

All timestamps are ISO-8601. All IDs are CUIDs. Protected routes require a
`Authorization: Bearer <token>` header.

Error responses share a common envelope:

```json
{ "error": { "code": "BAD_REQUEST", "message": "Validation failed", "details": {} } }
```

| Status | When                                             |
| ------ | ------------------------------------------------ |
| 400    | Validation failed (`details` = zod flatten)      |
| 401    | Missing/invalid token                            |
| 403    | Insufficient role                                |
| 404    | Resource not found                               |
| 409    | Conflict (e.g. email already registered)         |
| 422    | Generation request infeasible (`details` = list) |
| 429    | Rate limited                                     |

---

## Auth

### POST `/auth/register`

```json
{ "email": "you@example.com", "name": "You", "password": "min8chars" }
```

Response `201`:

```json
{ "token": "jwt...", "user": { "id": "...", "email": "...", "role": "USER" } }
```

### POST `/auth/login`

```json
{ "email": "admin@mydreamteam.dev", "password": "Password123!" }
```

Response `200`: same shape as register.

### GET `/auth/me` 🔒

```json
{ "user": { "id": "...", "email": "...", "name": "...", "role": "ADMIN" } }
```

---

## Matches & Players

### GET `/matches`

```json
{
  "data": [
    {
      "id": "...",
      "name": "India vs Australia",
      "teamA": "India",
      "teamB": "Australia",
      "venue": "Wankhede Stadium, Mumbai",
      "matchType": "ODI",
      "status": "UPCOMING",
      "_count": { "players": 22 }
    }
  ]
}
```

### GET `/matches/:id`

Returns the match including its Playing XI (`data.players`).

### GET `/players?matchId=<id>`

```json
{
  "data": [
    {
      "id": "...",
      "name": "Virat Kohli",
      "team": "A",
      "role": "BAT",
      "credits": 10,
      "selectionPct": 88,
      "captainPct": 34,
      "viceCaptainPct": 22,
      "projectedPoints": 70,
      "recentForm": 8.6,
      "battingOrder": 3,
      "expectedOvers": 0,
      "riskRating": 2,
      "isLocked": false,
      "isExcluded": false
    }
  ]
}
```

---

## Generation

### POST `/generate` 🔒

```json
{
  "matchId": "clx...",
  "async": false,
  "config": {
    "count": 30,
    "minCredits": 0,
    "maxCredits": 100,
    "roleBounds": { "WK": { "min": 1, "max": 4 }, "BOWL": { "min": 3, "max": 6 } },
    "teamBounds": { "A": { "min": 3, "max": 8 }, "B": { "min": 3, "max": 8 } },
    "lockedPlayerIds": ["clx_player_a"],
    "excludedPlayerIds": ["clx_player_b"],
    "minSelectionPct": 0,
    "maxSelectionPct": 100,
    "maxCommonPlayers": 8,
    "expandCaptaincy": false,
    "category": "DIFFERENTIAL"
  }
}
```

- `async: false` (default) — runs inline and returns ranked teams.
- `async: true` — creates a persisted job, enqueues it on BullMQ, returns `202` with a `jobId`.

Inline response `200`:

```json
{
  "data": {
    "teams": [
      {
        "playerIds": ["...", "..."],
        "captainId": "...",
        "viceCaptainId": "...",
        "credits": 99.5,
        "projectedPoints": 712.5,
        "score": 1043.2,
        "teamACount": 6,
        "teamBCount": 5,
        "roleCounts": { "WK": 1, "BAT": 4, "AR": 2, "BOWL": 4 },
        "riskScore": 3.4,
        "avgSelectionPct": 63.2,
        "differentialScore": 36.8,
        "category": "BALANCED",
        "fingerprint": "..."
      }
    ],
    "totalGenerated": 30,
    "totalExplored": 812,
    "truncated": true,
    "elapsedMs": 7
  }
}
```

Async response `202`:

```json
{ "data": { "jobId": "clx...", "status": "PENDING" }, "message": "Generation job queued" }
```

### GET `/generate/jobs/:id` 🔒

Returns the persisted job (`status`, `totalGenerated`, `error`, timings).

---

## Teams & Filtering

### GET `/teams?jobId=<id>&page=1&pageSize=25` 🔒

Paginated, score-ranked teams for a completed async job.

```json
{ "data": [/* FantasyTeam rows */], "page": 1, "pageSize": 25, "total": 100000, "totalPages": 4000 }
```

### POST `/filter` 🔒

```json
{
  "jobId": "clx...",
  "category": "SAFE",
  "minCredits": 95,
  "maxCredits": 100,
  "minProjectedPoints": 650,
  "captainId": "clx_player",
  "includesPlayerId": "clx_player",
  "page": 1,
  "pageSize": 50
}
```

Returns the same paginated envelope as `GET /teams`.

### GET `/teams/stats?jobId=<id>` 🔒

Aggregates for dashboard charts: category breakdown, credit/points averages, and top captain /
vice-captain exposure.

---

## Export

### POST `/export` 🔒

```json
{ "jobId": "clx...", "format": "csv", "limit": 10000 }
```

`format` ∈ `csv | excel | json | pdf`. Streams a file download
(`Content-Disposition: attachment`). Large result sets are streamed row-by-row.

---

## Rate limiting

- Global: `RATE_LIMIT_MAX` requests per `RATE_LIMIT_WINDOW_MS` per IP (defaults 120 / 60s).
- `/generate`: stricter (≈ 1/6 of the global budget).
