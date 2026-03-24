# MatchPoint

A full-stack web application for managing amateur Call of Duty: Warzone championships, built for the Brazilian competitive scene. MatchPoint handles team enrollment, match result submission, automatic score calculation, and real-time leaderboards.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Domain Model](#domain-model)
- [Scoring System](#scoring-system)
- [API Reference](#api-reference)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Roadmap](#roadmap)

---

## Overview

MatchPoint supports three championship formats:

| Format | Mode | Max Teams | Max Players |
|---|---|---|---|
| `BR_Quads` | Battle Royale | 37 | 148 |
| `BR_Trios` | Battle Royale | 50 | 150 |
| `Resurgence_Trios` | Resurgence | 15 | 45 |

Each championship tracks multiple matches. After each match, organizers submit placement and kill counts per team. Scores are calculated automatically based on a placement multiplier table and aggregated into a live leaderboard.

---

## Tech Stack

### Backend
- **.NET 8** — Web API with MVC controllers
- **Entity Framework Core 8** — Code-first, PostgreSQL provider (Npgsql)
- **PostgreSQL 16** — Primary database
- **Swashbuckle / Swagger** — API documentation and exploration

### Frontend
- **React 19** + **TypeScript** — UI layer
- **Vite 8** — Build tooling and dev server
- **Tailwind CSS 4** — Utility-first styling
- **Radix UI** — Accessible headless components (Dialog, Select, Toast, Label)
- **TanStack Query v5** — Server state management and caching
- **TanStack Table v8** — Leaderboard table with sorting
- **React Hook Form** + **Zod** — Form handling and schema validation
- **Zustand** — Client-side state
- **React Router v7** — Client-side routing
- **Axios** — HTTP client

### Infrastructure
- **Docker Compose** — Local PostgreSQL instance

---

## Architecture

The backend follows **Clean Architecture**, with strict dependency direction from outer layers toward the core:

```
MatchPoint.Api            → HTTP layer (controllers, middleware, DI wiring)
MatchPoint.Application    → Use cases (services, DTOs, interfaces)
MatchPoint.Infrastructure → EF Core context, migrations, persistence configurations
MatchPoint.Core           → Entities, enums, domain helpers (no external dependencies)
```

`MatchPoint.Core` has zero external package references. All domain logic — including the scoring rules — lives there and is independently testable.

---

## Domain Model

```
Championship
├── Name
├── Format          (BR_Quads | BR_Trios | Resurgence_Trios)
├── Status          (Open | InProgress | Finished)
├── StartDate
├── MatchPointThreshold
├── ChampionshipTeams  →  Team
└── Matches
    └── TeamMatchResult
        ├── Position
        ├── Kills
        └── Points  (calculated on write)
            └── PlayerMatchResult
                ├── Kills
                └── Points

Team
├── Name
└── Players
    ├── Name
    ├── Nickname / Gamertag
    └── Activision ID
```

Teams exist independently of championships. A team can be enrolled in multiple championships via the `ChampionshipTeam` join entity. Player-level kill tracking is available through `PlayerMatchResult`.

---

## Scoring System

Points per match are computed as:

```
Points = PlacementMultiplier × Kills
```

Teams that did not participate or have no placement recorded receive **0 points**.

### BR_Quads / BR_Trios

| Placement | Multiplier |
|---|---|
| 1st | 2.00× |
| 2nd – 5th | 1.80× |
| 6th – 10th | 1.60× |
| 11th – 15th | 1.40× |
| 16th – 20th | 1.20× |
| 21st – 25th | 1.00× |
| 26th – 30th | 0.80× |
| 31st – 35th | 0.60× |
| 36th – 40th | 0.40× |
| 41st+ | 0.20× |

### Resurgence_Trios

| Placement | Multiplier |
|---|---|
| 1st | 2.00× |
| 2nd – 3rd | 1.80× |
| 4th – 6th | 1.60× |
| 7th – 15th | 1.00× |
| Outside top 15 | 0× |

The `MatchPointThreshold` field on a championship defines the minimum cumulative score at which a team becomes eligible to win (Match Point mechanic). Threshold enforcement and win detection are handled at the application layer.

---

## API Reference

All endpoints are available under `/api`. A full interactive spec is served by Swagger at `http://localhost:5000/swagger` when running in Development mode.

### Championships

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/championships` | List all championships |
| `POST` | `/api/championships` | Create a championship |
| `GET` | `/api/championships/{id}` | Get championship by ID |
| `PUT` | `/api/championships/{id}` | Update championship |
| `DELETE` | `/api/championships/{id}` | Delete championship |
| `GET` | `/api/championships/{id}/teams` | List enrolled teams |
| `POST` | `/api/championships/{id}/teams` | Enroll a team |
| `DELETE` | `/api/championships/{id}/teams/{teamId}` | Remove a team |

### Matches

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/championships/{id}/matches` | List matches |
| `POST` | `/api/championships/{id}/matches` | Submit match results |
| `GET` | `/api/championships/{id}/matches/{matchId}` | Get match by ID |
| `PUT` | `/api/championships/{id}/matches/{matchId}` | Update match results |
| `DELETE` | `/api/championships/{id}/matches/{matchId}` | Delete match |

### Stats / Leaderboard

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/championships/{id}/stats` | Full leaderboard (sorted by total points) |

### Teams

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/teams` | List all teams |
| `POST` | `/api/teams` | Create a team |
| `GET` | `/api/teams/{id}` | Get team by ID |
| `PUT` | `/api/teams/{id}` | Update team |
| `DELETE` | `/api/teams/{id}` | Delete team |

### Players

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/players` | Add a player to a team |
| `PUT` | `/api/players/{id}` | Update player |
| `DELETE` | `/api/players/{id}` | Remove player |

---

## Getting Started

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)
- [Docker](https://www.docker.com/) (for the local database)

### 1. Start the database

```bash
docker compose up -d
```

This spins up PostgreSQL 16 on port `5432` with the `matchpoint` database pre-configured.

### 2. Run the backend

```bash
cd backend

# Apply migrations
dotnet ef database update --project MatchPoint.Infrastructure --startup-project MatchPoint.Api

# Start the API
dotnet run --project MatchPoint.Api
```

The API will be available at `http://localhost:5000`. Swagger UI is at `http://localhost:5000/swagger`.

### 3. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

### Environment

The backend reads its connection string from `appsettings.json`. For local development the default values match the Docker Compose configuration. To override, use `dotnet user-secrets` or environment variables:

```bash
# Example using dotnet user-secrets
cd backend/MatchPoint.Api
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=matchpoint;Username=matchpoint;Password=yourpassword"
```

---

## Project Structure

```
MatchPoint/
├── backend/
│   ├── MatchPoint.sln
│   ├── MatchPoint.Api/
│   │   ├── Controllers/         # Championships, Teams, Players, Matches, Stats
│   │   ├── Properties/          # launchSettings.json
│   │   ├── appsettings.json
│   │   └── Program.cs
│   ├── MatchPoint.Application/
│   │   ├── DTOs/                # Request/response contracts
│   │   └── Services/            # IChampionshipService, ITeamService, IMatchService, IStatsService...
│   ├── MatchPoint.Core/
│   │   ├── Entities/            # Championship, Team, Player, Match, TeamMatchResult, PlayerMatchResult
│   │   ├── Enums/               # ChampionshipFormat, ChampionshipStatus
│   │   └── Helpers/             # ScoringHelper (placement multiplier logic)
│   └── MatchPoint.Infrastructure/
│       └── Persistence/
│           ├── AppDbContext.cs
│           ├── Configurations/  # EF Fluent API configs per entity
│           └── Migrations/
├── frontend/
│   └── src/
│       ├── components/          # Layout, shared UI primitives
│       ├── pages/               # ChampionshipsPage, ChampionshipDetailPage, TeamsPage, MatchFormPage
│       ├── hooks/               # React Query hooks
│       ├── lib/                 # Axios client, shared types
│       └── stores/              # Zustand slices
├── docker-compose.yml
└── MatchPoint.sln
```

---

## Roadmap

Items currently tracked for upcoming iterations:

**Backend**
- Global exception handler middleware with standardized error responses
- FluentValidation for request validation
- Database indexes on foreign keys (`ChampionshipId`, `TeamId`, `MatchId`)
- Soft delete (`IsDeleted` / `DeletedAt`) for historical preservation
- Paginated listings (`/championships?page=1&size=20`)
- Health check endpoint (`GET /health`)
- Structured logging with Serilog (contextual fields: `matchId`, `championshipId`)
- Seed data for development and demo environments

**Frontend**
- Toast notifications replacing native browser `confirm()`
- Consistent error handling on all queries and mutations
- Client-side form validation before API calls
- Score progression chart (cumulative points per match per team)
- Leaderboard export to PDF / CSV
- Search and filter on teams and players
- Mobile-responsive table layout
- Centralized `Suspense` + `ErrorBoundary` replacing scattered loading states
