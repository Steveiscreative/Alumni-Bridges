# Modernization plan

## Target

Laravel owns API behavior and database access. Next.js owns browser rendering and interaction. The applications deploy independently and communicate through versioned JSON endpoints under `/api/v1`.

The legacy CodeIgniter application remains available until every route in a migrated domain has equivalent Laravel coverage and has been verified with production-shaped data.

## Legacy inventory

| Domain | Existing capabilities | Primary tables |
| --- | --- | --- |
| Alumni | Login, activation, directory, search, profile editing | `alumni`, `social_media` |
| Administration | Alumni CRUD, bulk import, admin CRUD, reference data | `admin`, `alumni`, `valid_*` tables |
| Giving | Donation entry and alumni allocation | `donations`, `alumni_donations` |
| Reporting | Donation totals and breakdowns by time, type, department, class | Reporting joins across alumni and donation tables |

The original application also uses MySQL stored procedures. These remain in place during the first phase; Laravel should call or replace one procedure only when its inputs, transaction behavior, and failure results are covered by tests.

## Database compatibility rules

1. Treat the existing MySQL database as the source of truth until a domain is explicitly cut over.
2. Keep legacy table and column names in models; do not introduce Laravel timestamp assumptions.
3. Avoid `php artisan migrate` against the existing database. A future additive migration must be backward-compatible with CodeIgniter and reversible.
4. Never copy MD5 authentication behavior into the permanent identity design. Add a controlled password rehash flow when an alumnus or administrator next signs in.
5. Write integration tests against MySQL for stored procedures and transactions that SQLite cannot faithfully represent.
6. Take a backup and exercise a restore before any schema-changing release.

## Migration sequence

1. **Foundation**: establish Laravel, Next.js, API health, CORS, CI, and legacy model mappings.
2. **Read-only alumni slice**: directory filtering, profile-safe data mapping, and pagination are implemented. Future work adds individual profile reads.
3. **Identity**: Laravel Sanctum provides cookie-based alumni sessions, student ID or email identification, CSRF protection, login throttling, generic failures, one-time bcrypt upgrades, activation tokens, and password reset tokens.
4. **Alumni writes**: self-service contact/social updates, current-password-verified rotation, and one-time emailed activation with hashed expiring tokens are implemented.
5. **Administration**: secure staff authentication, a dashboard, authorized alumni create/edit workflows, validated CSV imports, transactional reference data, and administrator-only staff-account management are implemented.
6. **Giving and reports**: transactional donation entry, alumni allocation, cached-total recomputation, filtering, annual totals, monthly trends, class/department/payment breakdowns, top donors, and spreadsheet-safe CSV exports are implemented.
7. **Community**: additive privacy and connection tables provide discoverability controls, profile introductions, request notes, and consent-based connection management.
8. **Cutover**: route production traffic to Next.js, retain CodeIgniter as a rollback deployment, then archive it after the observation window.

## API conventions

- Prefix routes with `/api/v1`.
- Return JSON:API-like resources using explicit resource classes rather than serializing Eloquent models directly.
- Use request validation classes for every write endpoint.
- Use authorization policies for alumni-owned profiles and administrator operations.
- Keep frontend environment values in `NEXT_PUBLIC_API_URL`; do not embed database or service credentials in Next.js.
- Return stable `422` validation responses and explicit `401`, `403`, `404`, `409`, and `503` responses.
- Use first-party, credentialed SPA requests protected by Sanctum rather than exposing bearer tokens to browser JavaScript.
- Require HTTPS and secure, HTTP-only, SameSite session cookies in production.

## Definition of done for a migrated domain

- Legacy behavior and route outcomes are documented.
- Laravel request, policy, and MySQL integration tests pass.
- Next.js covers loading, empty, error, and success states.
- Existing CodeIgniter and Laravel can address the same records without divergent writes.
- Structured logs and request correlation are available for the new API.
- A rollback route is documented and tested.
