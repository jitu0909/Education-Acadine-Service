# EDVEXA — Education Platform

Multi-tenant Education SaaS for coaching institutes. One codebase, one PostgreSQL database, tenant isolation via `tenant_id`.

## Architecture

```
Next.js Frontend  →  Spring Boot API  →  PostgreSQL (shared, tenant_id on every row)
```

See [`/docs`](docs/) for full architecture, database design, API spec, and roadmap.

## Tech Stack (Official MVP)

| Component | Technology |
|-----------|-----------|
| Database | PostgreSQL + Flyway |
| Backend | Spring Boot 3.4 + Java 21 |
| ORM | Hibernate / JPA |
| Frontend | Next.js 15 + TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Auth | Spring Security + JWT |
| Cache | Redis — later |
| Storage | S3-compatible — later |
| AI | Gemini/OpenAI — later |
| Mobile | Flutter — later |

See [`docs/infrastructure.md`](docs/infrastructure.md) for full details.

## Quick Start (PostgreSQL local — no Docker)

**Requirements:** PostgreSQL, Java 21, Maven, Node.js 18+

### 1. Setup PostgreSQL (once)

Install from https://www.postgresql.org/download/windows/

Create database:
```powershell
psql -U postgres -f scripts/setup-postgres.sql
```

Set password if needed:
```
DB_PASSWORD=your_postgres_password
```

### 2. Start backend
Double-click **`START-BACKEND.bat`** or:
```powershell
cd backend
mvn spring-boot:run
```

### 3. Start frontend
Double-click **`START-FRONTEND.bat`** or:
```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**

### Fallback without PostgreSQL
```powershell
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=h2
```

### Default Login

| Role | Email | Password |
|------|-------|----------|
| Super Admin | superadmin@edvexa.com | admin123 |
| Institute Admin (demo) | admin@edvexa.com | admin123 |
| Teacher (demo) | teacher@edvexa.com | teacher123 |
| Student (demo) | student@edvexa.com | student123 |

Legacy super admin (older DBs): `superadmin@acadine.com` / `admin123`

Demo institute **ABC Physics Classes** is auto-seeded when using the H2 profile.

## Project Structure

```
├── docs/                  # Architecture & product documentation
├── backend/               # Spring Boot API
│   └── src/main/java/com/acadine/education/
│       ├── auth/          # JWT authentication
│       ├── tenant/        # Tenant management
│       ├── user/          # User & RBAC
│       ├── common/        # TenantContext, base entities
│       └── ...            # Feature modules (Phase 1+)
├── frontend/              # Next.js web app
│   └── src/
│       ├── app/           # Routes (login, super-admin, app)
│       ├── components/    # Design system
│       ├── features/      # Feature modules
│       └── services/      # API client
└── docker-compose.yml     # Local PostgreSQL
```

## Multi-Tenancy

Every tenant-owned table has `tenant_id`. The backend sets it from JWT — never from the frontend.

```
Login → JWT (tenantId) → TenantContext → Repository → WHERE tenant_id = ?
```

Designed for future migration to database-per-tenant without API changes.

## Development Phases

| Phase | Focus | Status |
|-------|-------|--------|
| 0 | Architecture + Auth + Tenant | Done |
| 1 | Super Admin + Institute Admin CRUD | Done |
| 2 | Attendance + Notices + Material | Done |
| 3 | Teacher + Student portals | Next |
| 4+ | Fees, Tests, AI, Mobile | Future |

See [`docs/development-roadmap.md`](docs/development-roadmap.md) for the full plan.

## Environment Variables

Copy `.env.example` to `.env` and adjust as needed:

```
JWT_SECRET=your-secret-key-min-256-bits
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## End-to-end tests (Playwright)

Playwright is configured in `frontend/` with desktop + mobile Chromium projects. Cursor can also drive the app through the Playwright MCP server declared in `.cursor/mcp.json`.

```powershell
# Terminal 1 — API (H2 demo data)
cd backend
mvn spring-boot:run "-Dspring-boot.run.profiles=h2"

# Terminal 2 — web
cd frontend
copy .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://127.0.0.1:8080
npm install
npm run dev -- -H 127.0.0.1 -p 3411

# Terminal 3 — tests
cd frontend
$env:PLAYWRIGHT_BASE_URL="http://127.0.0.1:3411"
npx playwright install chromium
npm run test:e2e
```

Useful scripts: `test:e2e:desktop`, `test:e2e:mobile`, `test:e2e:report`.

## License

Private — All rights reserved.
