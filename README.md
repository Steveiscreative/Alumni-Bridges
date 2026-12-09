# Alumni Bridges

Alumni relationship and engagement management for colleges and universities. The repository contains the original CodeIgniter application plus a new Laravel API and Next.js frontend.

## New architecture

```text
frontend/   Next.js App Router application
backend/    Laravel JSON API
application/
system/     Original CodeIgniter application (retained during migration)
```

The legacy MySQL schema remains the initial source of truth. Laravel models under `backend/app/Models/Legacy` map to the existing tables without relying on automatic timestamps or changing their structure.

## Requirements

- PHP 8.3+
- Composer 2
- Node.js 20+
- MySQL 8
- Docker (optional, for local MySQL)

## Local development

1. Start MySQL if a local instance is not already available:

   ```bash
   docker compose up -d mysql
   ```

2. Configure and run Laravel:

   ```bash
   cd backend
   cp .env.example .env
   php artisan key:generate
   php artisan legacy:setup-demo
   php artisan serve
   ```

   For the Docker database, set `DB_PORT=3307` and `DB_PASSWORD=alumni_bridges` in `backend/.env`. Port 3307 avoids the common local MySQL port conflict on 3306. Import a development copy of the legacy database before exercising legacy domains. Do not run Laravel migrations against a production legacy database.

3. Configure and run Next.js in another terminal:

   ```bash
   cd frontend
   cp .env.example .env.local
   npm run dev
   ```

Open `http://localhost:3000`. The page reports whether it can reach Laravel's versioned health endpoint at `http://localhost:8000/api/v1/health`. Use **Open directory** to exercise the migrated alumni directory.

## Validation

```bash
cd backend && php artisan test
cd frontend && npm run lint && npm run build
```

## Migration

The application will be moved behind one domain at a time. No schema rename, destructive migration, or write-path cutover happens in the foundation stage.

See [docs/MODERNIZATION.md](docs/MODERNIZATION.md) for the domain inventory, database rules, API conventions, and cutover sequence.
