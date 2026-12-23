# Abey's Space

**Your own little corner of the universe.** A personal life management app built with Next.js, Go, Gin and PostgreSQL.

## Product scope

- **Dashboard** — overview and summaries across personal modules.
- **Hobbies** — books (want to read, reading, finished) and movies/series (watchlist, watching, watched).
- **Journaling** — dated entries, mood and personal reflections.
- **Notes** — quick notes, pinned notes and archive.
- **Finance** — income/expenses, categories, monthly and category budgets, subscriptions and reports.
- **Gwoman** — separate private space for menstrual cycle logs and fasting debt/completion records.
- **Memories** — photos, captions, dates and locations.

The current starter provides the project foundation, initial module screens, PostgreSQL schema and a dashboard summary API. Full CRUD workflows are planned incrementally.

## Stack

- Frontend: Next.js 14 App Router, React, TypeScript, Tailwind CSS, lucide-react
- Backend: Go 1.22+, Gin, pgx
- Database: PostgreSQL 16
- Local infrastructure: Docker Compose

## Run locally

Requirements: Docker Desktop, Go 1.22+, Node.js 20+ and npm.

### 1. Start PostgreSQL

From the project root:

```bash
docker compose up -d
```

The SQL schema is mounted into PostgreSQL's initialization directory. **Important:** Docker runs these initialization scripts only when the database volume is first created. If you already ran an older starter and need to recreate the local database with the new schema, back up anything you need and run:

```bash
docker compose down -v
docker compose up -d
```

This deletes the local database volume. Do not run `down -v` if you need to keep existing data.

### 2. Start the Go API

```bash
cd backend
cp .env.example .env
go mod tidy
go run ./cmd/api
```

API: `http://localhost:8080`
Health: `http://localhost:8080/health`
Dashboard: `http://localhost:8080/api/v1/dashboard`

### 3. Start Next.js

In a second terminal:

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Database modules

The initial schema includes journals, notes, books, movies/series, habits, finance categories, transactions, budgets, subscriptions, Gwoman cycle logs, fasting summary/logs and memories.

Money uses PostgreSQL `NUMERIC` to avoid floating-point currency errors. Gwoman is intentionally a separate module. The current schema is a local single-user development foundation; before real/private use, add authentication, a `user_id` ownership model, authorization checks and privacy tests. Do not deploy the current app with sensitive Gwoman data until those protections are implemented.

## Suggested implementation order

1. Environment and database verification.
2. Authentication and per-user data isolation.
3. Journal CRUD, then Notes CRUD.
4. Books and Movies/Series CRUD.
5. Finance transactions, budgets and subscriptions.
6. Gwoman cycle and fasting logs with privacy controls.
7. Memories, analytics, exports and reminders.

## Design tokens

- Midnight: `#171923`
- Navy: `#252B3B`
- Panel: `#202431`
- Silver grey: `#A5A8B3`
- Soft pink: `#E9B9C8`

Dark mode is the initial theme. Soft pink is reserved for accents and highlights.
