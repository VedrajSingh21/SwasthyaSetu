# Local synthetic demo setup

## Prerequisites

- Node.js 24.24.0 and npm 11.17+ (root lockfile is checked in).
- Git.
- Optional: a disposable local PostgreSQL instance for database-backed demonstrations, not any existing Supabase or real database.

```bash
git clone https://github.com/VedrajSingh21/SwasthyaSetu.git
cd SwasthyaSetu
npm ci
npm run verify
```

Web-only: `npm run dev --workspace web`, then http://localhost:5173.

## Local API (optional)

Create a **new disposable** PostgreSQL database named `swasthyasetu_demo` on loopback, with a local database account. For example, if Docker is already installed:

```sh
docker run --rm --name swasthyasetu-demo -e POSTGRES_PASSWORD=password -e POSTGRES_DB=swasthyasetu_demo -p 127.0.0.1:5432:5432 -d postgres:17
```

Copy root `.env.example` to `.env`, adjusting the example credentials to your local database. The API only accepts the loopback demo database, with no URI query parameters. Do not mount production data or forward the API. All integrations must remain mock/simulated; leave provider credentials unset.

Initialize the empty database with the three checked SQL migrations and insert fictional samples:

```bash
npm run db:init --workspace api
npm run db:seed --workspace api
```

Seed once in a fresh database; it prints generated demo patient/facility IDs. The initialization script includes the historical enum changes missing from the migration journal and rejects databases with existing public tables. The seed runs in a transaction and rejects repeated seeding. Do not run against existing data. If you want to connect sample UI workflows, copy `apps/web/.env.example` to `apps/web/.env.local` and set the generated IDs.

```bash
npm run build --workspace api
npm run start:prod --workspace api
# In a separate terminal:
npm run dev --workspace web
```

- Web: http://localhost:5173
- API process liveness: http://127.0.0.1:3000/health (does not query PostgreSQL)
- Database: http is not applicable; PostgreSQL protocol on 127.0.0.1:5432.

When finished with the disposable Docker example, `docker stop swasthyasetu-demo` removes it. Do not input names, phone numbers, identity records, real credentials or medical documents.

## Mobile

The Expo project lives at `apps/worker`; `npm run start --workspace worker` starts the scaffold. It is not a finished ASHA workflow and the web/API CI does not verify Android/iOS runtime.

## Verification boundaries

`npm run verify` is fully local/no-key: build, lint, typecheck, current unit tests, mocked-db HTTP tests and compiled process smoke. A separate CI job uses disposable PostgreSQL 17 for initialization and seeding, checks fixture counts and selected real HTTP reads with `npm run smoke:db`, and verifies reruns of initialization and seeding fail. Run that smoke only after a fresh fixture seed, with an explicit demo DATABASE_URL and compiled API. This does not prove every referral transition end-to-end, live provider data, regulated compliance or clinical accuracy. Historical scripts starting with `test-`, `test_` and `e2e-audit` are not part of the verified suite and are not provider integration tests; live provider activation has been removed from the demo.
