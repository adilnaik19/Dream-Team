# Database ER Diagram

```mermaid
erDiagram
  User ||--o{ GenerationJob : creates
  User ||--o{ AuditLog : triggers
  Match ||--o{ Player : has
  Match ||--o{ GenerationJob : "is target of"
  Match ||--o{ FantasyTeam : produces
  GenerationJob ||--o{ FantasyTeam : yields

  User {
    string id PK
    string email UK
    string passwordHash
    string name
    enum   role "ADMIN | USER"
    datetime createdAt
  }

  Match {
    string id PK
    string name
    string teamA
    string teamB
    string venue
    string toss
    string matchType
    datetime startTime
    enum   status "UPCOMING | LIVE | COMPLETED"
    float  venueBias
  }

  Player {
    string id PK
    string matchId FK
    string name
    enum   team "A | B"
    enum   role "WK | BAT | AR | BOWL"
    float  credits
    float  selectionPct
    float  captainPct
    float  viceCaptainPct
    float  projectedPoints
    float  recentForm
    int    battingOrder
    string bowlingType
    float  expectedOvers
    float  riskRating
    bool   isLocked
    bool   isExcluded
  }

  GenerationJob {
    string id PK
    string userId FK
    string matchId FK
    enum   status "PENDING | RUNNING | COMPLETED | FAILED"
    json   config
    int    requested
    int    totalGenerated
    string error
    datetime startedAt
    datetime completedAt
  }

  FantasyTeam {
    string id PK
    string jobId FK
    string matchId FK
    string[] playerIds
    string captainId
    string viceCaptainId
    float  credits
    float  projectedPoints
    float  score
    int    teamACount
    int    teamBCount
    int    wkCount
    int    batCount
    int    arCount
    int    bowlCount
    float  riskScore
    enum   category "SAFE | BALANCED | DIFFERENTIAL | GRAND_LEAGUE | HIGH_RISK | LOW_RISK"
    string fingerprint "unique per (jobId, fingerprint)"
  }

  AuditLog {
    string id PK
    string userId FK
    string action
    string entity
    string entityId
    json   metadata
    string ip
    string userAgent
    datetime createdAt
  }
```

## Notes

- `FantasyTeam` has a **unique `(jobId, fingerprint)`** constraint so duplicate lineups are skipped
  on bulk insert.
- Indexes support the hot paths: teams by `(jobId, score)`, players by `(matchId, role)` and
  `(matchId, team)`, jobs by `status`/`userId`, and audit logs by `action`/`createdAt`.
- `playerIds` is a Postgres text array; `has` queries power the "team includes player" filter.
