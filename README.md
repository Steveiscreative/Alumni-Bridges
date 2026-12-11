# Alumni Bridges

Alumni Bridges is an alumni relationship and engagement platform for colleges and universities. It brings together alumni records, self-service profiles, institutional administration, donations, and giving reports in one system.

The project began as a CodeIgniter application and is now being modernized into a Laravel JSON API with a Next.js frontend. The legacy application remains in the repository so features can move incrementally without losing access to the existing data or workflows.

## Project goals

- Give staff a reliable place to manage alumni and administrator records.
- Let alumni find classmates and maintain their own profiles.
- Track donations and connect gifts to alumni.
- Provide useful giving reports by year, department, degree, class, and payment type.
- Replace the legacy interface and data access patterns in small, verifiable stages.

## What is available

### Legacy application

The original application provides:

| Area | Capabilities |
| --- | --- |
| Alumni | Sign-in, first-time password setup, directory search, filters, and profile updates |
| Administration | Alumni CRUD, CSV import, administrator management, departments, degrees, and social networks |
| Giving | Donation entry, payment types, and alumni-to-donation records |
| Reporting | Annual giving totals, monthly trends, top donors, and department/class breakdowns |

The legacy application uses server-rendered PHP views, jQuery-era JavaScript, MySQL tables, and stored procedures. Its main code lives under `application/`, `system/`, and `_frontend/`.

### Modern platform

The new platform currently includes:

- A Laravel 13 API with versioned routes under `/api/v1`.
- A Next.js 16 App Router frontend with TypeScript, React, and Tailwind CSS.
- A live API health check.
- A read-only alumni directory with name search, department/degree/year filters, pagination, and empty/error/loading states.
- Eloquent mappings for the existing legacy tables without changing their schema.
- A local demo-data command that creates compatible directory tables and representative alumni records.
- Secure alumni and staff authentication through Laravel Sanctum with isolated, CSRF-protected, HTTP-only session cookies.
- Automatic migration from legacy MD5 credentials to Laravel's bcrypt password hashes after a successful sign-in.
- Login throttling, generic authentication errors, and session-aware account/logout screens.
- A staff dashboard with record totals, recent alumni, protected alumni create/edit workflows, CSV preview/import, managed degree/department reference data, administrator-only staff account management, and giving records.
- Privacy-controlled alumni profiles with optional introductions and consent-based connection requests.
- Self-service alumni contact/social updates, token-based first-time activation, password reset, and secure password rotation with forced reauthentication.
- Separate backend and frontend production builds with GitHub Actions.

Alumni profile writes, administrator management, reference-data editing, imports, donations, and reports still use the legacy implementation or are planned for migration. Staff can now create and edit alumni records through an authorized, validated modern workflow.

## Architecture

```text
Browser
  │
  ▼
frontend/                 Next.js App Router + React + TypeScript
  │  /api/v1/*
  ▼
backend/                  Laravel API + Eloquent
  │
  ▼
MySQL                     Legacy-compatible tables and stored procedures

application/ + system/    Legacy CodeIgniter application
_frontend/                Legacy Grunt/jQuery frontend source
database_code.sql         Legacy stored procedures and trigger definitions
docs/                     Architecture and migration guidance
```

Laravel owns new API behavior and database access, while Next.js owns the new browser experience. Both applications can evolve and deploy independently.

The existing MySQL schema is the initial source of truth. Laravel models in `backend/app/Models/Legacy` explicitly map legacy table names and disable Laravel timestamp assumptions. New code must expose resources explicitly rather than serializing password-bearing database rows directly.

## Data model

The current application is organized around these core records:

- `alumni` — identity, contact details, education, role, and donation total
- `admin` — administrative users and roles
- `social_media` — alumni social profiles
- `donations` and `alumni_donations` — gifts and their alumni relationships
- `valid_departments`, `valid_degrees`, and other `valid_*` tables — controlled lookup values

Legacy stored procedures perform important validation, updates, and reporting. They remain in place until the relevant behavior is covered by Laravel tests and can be replaced safely.

## Repository map

| Path | Purpose |
| --- | --- |
| `frontend/` | Modern Next.js application |
| `backend/` | Modern Laravel API |
| `application/` | Legacy CodeIgniter controllers, models, views, and configuration |
| `system/` | Vendored legacy CodeIgniter framework |
| `_frontend/` | Legacy frontend source and Grunt project |
| `database_code.sql` | Stored procedures and donation trigger |
| `compose.yaml` | Local MySQL development service |
| `docs/MODERNIZATION.md` | Detailed migration sequence and compatibility rules |
| `.github/workflows/modernization-ci.yml` | Laravel and Next.js validation pipeline |

## Requirements

- PHP 8.3+
- Composer 2
- Node.js 20+
- npm
- MySQL 8
- Docker, if you want the repository-managed local MySQL service

## Local development

### 1. Start MySQL

```bash
docker compose up -d mysql
```

The container exposes MySQL on host port `3307`, because `3306` is commonly already used by an installed database or DevKinsta.

### 2. Start Laravel

```bash
cd backend
cp .env.example .env
php artisan key:generate
php artisan legacy:setup-demo
php artisan serve
```

For the Docker database, ensure `backend/.env` contains:

```env
DB_HOST=127.0.0.1
DB_PORT=3307
DB_DATABASE=alumni_bridges
DB_USERNAME=alumni_bridges
DB_PASSWORD=alumni_bridges
```

The demo setup command is repeatable and preserves records that already exist. To work with legacy features, import a development copy of the original schema and data instead of using production credentials.

For the generated demo records, sign in with student ID `100001` or email `maya.chen@example.test` and password `AlumniBridge123!`. Demo credentials are for local development only; the command is disabled in production.

The local staff account is `admin@example.test` with password `AdminBridge123!`. It opens the staff workspace at `http://localhost:3000/admin`, including alumni create/edit management.

Laravel runs at `http://localhost:8000`. The current API health endpoint is:

```text
GET /api/v1/health
```

The migrated directory endpoint is:

```text
GET /api/v1/alumni
```

Authentication uses `POST /api/v1/auth/login`, `GET /api/v1/auth/session`, and `DELETE /api/v1/auth/session`. The login request accepts an `identifier` containing either a student ID or email address. First-party browser requests must first request `/sanctum/csrf-cookie` and send the resulting `XSRF-TOKEN`.

### 3. Start Next.js

In a second terminal:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`, then select **Open directory** to use the new alumni experience.

To stop local MySQL:

```bash
docker compose down
```

## Validation

Run each application's checks independently:

```bash
cd backend
php artisan test
vendor/bin/pint --test

cd ../frontend
npm run lint
npm run build
```

Laravel feature tests cover the directory API, filtering, pagination metadata, and sensitive-field exclusion. Next.js validation includes ESLint, TypeScript, and a production build.

## Modernization approach

The migration is domain-by-domain:

1. **Foundation** — Laravel, Next.js, API health, CORS, CI, and legacy mappings
2. **Read-only alumni directory** — implemented with search, filters, and pagination
3. **Identity** — implemented with Sanctum sessions, CSRF checks, throttling, safe legacy hash upgrades, activation, and password reset
4. **Alumni writes** — self-service contact/social updates, secure password rotation, and one-time emailed activation are implemented
5. **Administration** — staff authentication, the dashboard, alumni create/edit, CSV imports, reference data, and staff-account governance are implemented.
6. **Giving and reporting** — donation entry, alumni allocation, filtered records, annual summaries, monthly trends, giving breakdowns, and spreadsheet-safe CSV exports are implemented
7. **Community** — privacy-aware alumni profiles, profile introductions, connection requests with notes, and connection management are implemented
8. **Cutover** — production routing, observation, rollback, and legacy retirement

No production schema migration or destructive write-path cutover occurs during the current foundation stage.

See [docs/MODERNIZATION.md](docs/MODERNIZATION.md) for database compatibility rules, API conventions, domain definitions, and the release checklist.

Production image setup, environment requirements, additive migrations, smoke tests, and the cutover/rollback sequence are documented in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Current safety notes

- Do not run Laravel migrations or the demo setup command against a production legacy database.
- Legacy authentication uses MD5. The modernization must replace it through a controlled rehash-on-login flow rather than preserving MD5 as the new password format.
- Production must set `SESSION_SECURE_COOKIE=true`, serve both applications over HTTPS, and use an explicit `SANCTUM_STATEFUL_DOMAINS` allowlist.
- Back up and test restoring the database before any schema-changing release.
- Use development data when exercising stored procedures or write paths.
