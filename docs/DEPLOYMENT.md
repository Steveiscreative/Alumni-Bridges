# Production deployment and cutover

This repository ships separate Laravel and Next.js images. The reference production Compose file assumes an external HTTPS reverse proxy or load balancer terminates TLS in front of the two services.

## Required production configuration

Copy `production.env.example` and provide real values. Never commit it.

- `APP_KEY` must be a stable Laravel application key.
- `BACKEND_URL` and `FRONTEND_URL` must be the externally visible HTTPS origins.
- `SANCTUM_STATEFUL_DOMAINS` must contain only the Next.js host and any required trusted development hosts.
- `SESSION_DOMAIN` should be the shared parent domain when API and frontend are subdomains; leave it empty when local cross-port development is used.
- MySQL and mail credentials must come from the deployment secret store.

The production API uses secure, HTTP-only session cookies. `SESSION_SECURE_COOKIE=true` is enforced in the Compose definition.

`compose.production.yaml` intentionally connects to an externally managed MySQL database instead of starting an empty production database. Point `DB_HOST` at the existing legacy database so the modern and legacy applications share the same source of truth during cutover.

## Build and preflight

```bash
cp production.env.example .env.production.local
docker compose --env-file .env.production.local -f compose.production.yaml build
docker compose --env-file .env.production.local -f compose.production.yaml config
```

Run the normal application checks before building:

```bash
cd backend && php artisan test && vendor/bin/pint --test
cd frontend && npm run lint && npm run build
```

## Database release

1. Take a database backup and verify a restore in an isolated environment.
2. Import or preserve the existing legacy CodeIgniter schema as the source of truth.
3. Run only the additive modern migration files for the release:

   ```bash
   docker compose --env-file .env.production.local -f compose.production.yaml \
     run --rm backend php artisan migrate --path=database/migrations/2026_12_11_000000_create_community_privacy_table.php --force

   docker compose --env-file .env.production.local -f compose.production.yaml \
     run --rm backend php artisan migrate --path=database/migrations/2026_12_11_000001_create_alumni_connections_table.php --force

   docker compose --env-file .env.production.local -f compose.production.yaml \
     run --rm backend php artisan migrate --path=database/migrations/2026_12_11_000002_create_alumni_activation_tokens_table.php --force

   docker compose --env-file .env.production.local -f compose.production.yaml \
     run --rm backend php artisan migrate --path=database/migrations/2026_12_11_000003_create_alumni_password_reset_tokens_table.php --force
   ```

4. Do not run the local `legacy:setup-demo` command in production.
5. Do not run every migration blindly against a legacy database. Audit each future migration for CodeIgniter compatibility before release.

## Start

```bash
docker compose --env-file .env.production.local -f compose.production.yaml up -d
docker compose --env-file .env.production.local -f compose.production.yaml ps
```

The API health endpoint is `GET /api/v1/health`. It returns `503` when MySQL is unavailable and is used by the production container healthcheck.

## Cutover sequence

1. Deploy the Laravel API beside the existing CodeIgniter application; keep legacy routing unchanged.
2. Deploy Next.js and restrict it to staff or staged test users.
3. Verify alumni login by email and student ID, activation, password reset, alumni edits, community privacy, connections, admin CRUD, imports, donations, and reports.
4. Verify the same records from the legacy application after each modern write.
5. Switch the public frontend hostname to Next.js while preserving direct rollback routing to CodeIgniter.
6. Observe API errors, authentication failures, database latency, and import/export usage.
7. Roll back only the frontend route if a user-facing defect appears. Leave additive tables and data in place unless the tested release notes explicitly require removal.
8. Retire a CodeIgniter route only after its modern replacement has completed an agreed observation window and the legacy route has a verified rollback target.

## Smoke tests

- `GET /api/v1/health` reports `status: ok` and `database: ok`.
- Alumni can sign in, update an account, rotate a password, and sign back in.
- Activation and reset messages arrive from the configured mail provider.
- Staff cannot reach another role's endpoints; administrators can still manage staff.
- CSV import rejects an invalid batch without partial writes.
- A donation recomputes the alumni total and appears in the selected reporting year.
- A report export downloads CSV and dangerous leading characters are prefixed safely.
- Community profiles obey discoverability, email, location, and social privacy.

## Rollback

Rollback the Next.js hostname to the prior frontend first. If the API release itself is defective, preserve database data and route only known-good legacy operations back to CodeIgniter.

Do not delete modern additive tables during an application rollback. They do not replace legacy tables, and deleting them would destroy recovery evidence and newly accepted community/credential data.
