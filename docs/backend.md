# Backend

The API runs inside the existing Astro project as on-demand API routes. Pages stay pre-rendered; only `/api/*` runs on the server.

## Stack

| Concern | Choice |
|---|---|
| HTTP | Astro API routes + `@astrojs/node` (standalone) |
| Database | PostgreSQL, Drizzle ORM, `postgres` driver — see [database.md](database.md) |
| Migrations | `drizzle-kit` (SQL files in `drizzle/migrations/`) |
| Validation | Zod |
| Logging | pino (JSON in production, readable one-liners in development) |
| Local database | `embedded-postgres` (real PostgreSQL 18, no install needed) |

## Layout

```
src/
  middleware.ts                 request ID, request logging, centralised error handling (/api only)
  env.d.ts                      types for Astro.locals (requestId, log)
  pages/api/
    [...path].ts                JSON 404 for unknown API paths
    v1/                         routes: thin, delegate to controllers
  server/
    config/env.ts               environment validation
    lib/                        logger, errors, money helper
    http/                       response envelope, request validation, 405 helper
    db/
      client.ts                 connection pool
      schema/                   Drizzle table definitions
      migrate.ts, seed.ts       CLI scripts
    modules/<feature>/
      *.schemas.ts              request validation
      *.controller.ts           HTTP in/out
      *.service.ts              business logic
      *.repository.ts           database queries
  shared/                       API response and DTO types (usable by the frontend)
drizzle/migrations/             generated + hand-written SQL migrations
scripts/local-db.mjs            local PostgreSQL launcher
```

A request flows: route → controller (validates input) → service → repository → database. Anything thrown anywhere is turned into the standard error response by `src/middleware.ts`.

## Response format

```jsonc
// success
{ "success": true, "data": { ... }, "meta": { "requestId": "…", "pagination": { ... } } }

// error
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [{ "path": "query.size", "message": "…" }] }, "meta": { "requestId": "…" } }
```

Error codes: `BAD_REQUEST` 400, `UNAUTHORIZED` 401, `FORBIDDEN` 403, `NOT_FOUND` 404, `METHOD_NOT_ALLOWED` 405, `CONFLICT` 409, `VALIDATION_ERROR` 422, `RATE_LIMITED` 429, `INTERNAL_ERROR` 500, `SERVICE_UNAVAILABLE` 503. Every response carries an `X-Request-Id` header matching `meta.requestId` and the log lines for that request.

## Endpoints

| Method | Path | Notes |
|---|---|---|
| GET | `/api/v1/health/live` | Process is up (no DB call) |
| GET | `/api/v1/health/ready` | Database reachable; 503 otherwise |
| GET | `/api/v1/dresses` | `size`, `occasion`, `sort` (`featured`, `price_asc`, `price_desc`, `name`), `page`, `pageSize` (≤100) |
| GET | `/api/v1/dresses/:slug` | Full dress detail |
| GET | `/api/v1/occasions` | |
| GET | `/api/v1/rental-rules` | Rental days, extension fee, deposit, service areas |

Money is in whole centavos (`280000` = ₱2,800.00). Measurements are in inches.

## Running locally

```bash
npm install
npm run dev
```

`npm run dev` ([scripts/dev.mjs](../scripts/dev.mjs)) creates `.env` if missing, starts a local PostgreSQL on 127.0.0.1:54329 (data in `.data/postgres`), applies new migrations, loads sample data the first time, then starts Astro. Ctrl+C stops everything.

- `npm run db:studio` — browse the data (while dev is running).
- `npm run db:reset` — delete the local database for a fresh start.
- `npm run db:local` — run only the database, without the site.
- If `DATABASE_URL` points to another database (e.g. Supabase), the local database steps are skipped; run `npm run db:migrate` yourself.

## Changing the schema

1. Edit files in `src/server/db/schema/`.
2. `npm run db:generate -- --name=describe_change` creates a SQL migration in `drizzle/migrations/`. Review it.
3. `npm run db:migrate` applies it. Commit the migration with the schema change.

For things Drizzle can't express (like the `EXCLUDE` constraint in `0001_constraints_and_reference_data.sql`), create an empty migration with `npx drizzle-kit generate --custom --name=...` and write the SQL by hand.

## Production

- Build: `npm run build`. Start: `npm start` (runs `dist/server/entry.mjs`; set `HOST=0.0.0.0` and `PORT` as your host requires).
- Required env: `DATABASE_URL`. Optional: `LOG_LEVEL`, `DATABASE_POOL_MAX`, `DATABASE_SSL`, `DATABASE_PREPARE`. See `.env.example`.
- Run `npm run db:migrate` as a release step before starting the new version.
- Health checks: liveness `/api/v1/health/live`, readiness `/api/v1/health/ready`.
- The seed script contains sample data and refuses to run in production. Reference data (sizes, occasions, roles, permissions) is created by migrations.
- Supabase: use the session pooler (port 5432), or the transaction pooler (port 6543) with `DATABASE_PREPARE=false`.
