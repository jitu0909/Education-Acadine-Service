# Infrastructure Stack — Education Acadine Platform

Official MVP infrastructure choices for this project.

## Recommended Stack

| Component | Choice | Status in codebase |
|-----------|--------|-------------------|
| Database | **PostgreSQL** | Active — Flyway migrations in `db/migration/` |
| Backend | **Spring Boot + Java 21** | Active — `backend/` |
| ORM | **Hibernate / JPA** | Active — `@Entity`, repositories |
| Migration | **Flyway** | Active — versioned SQL migrations |
| Frontend | **Next.js + TypeScript** | Active — `frontend/` |
| UI | **Tailwind + shadcn/ui** | Active — `components/ui/` |
| Authentication | **Spring Security + JWT** | Active — `auth/` module |
| Cache | Redis | Later — config stub in `application.yml` |
| File storage | S3-compatible storage | Later — config stub in `application.yml` |
| AI | Gemini / OpenAI / etc. | Later — config stub in `application.yml` |
| Mobile | Flutter | Later — same backend API |

## Architecture Diagram

```
┌─────────────────┐     ┌──────────────────────────┐     ┌─────────────┐
│  Next.js + TS   │────▶│  Spring Boot + Java 21   │────▶│ PostgreSQL  │
│  Tailwind       │     │  Spring Security + JWT   │     │  (Flyway)   │
│  shadcn/ui      │     │  Hibernate/JPA           │     └─────────────┘
└─────────────────┘     └──────────────────────────┘
        │                            │
        │                     (later) Redis cache
        │                     (later) S3 file storage
        │                     (later) AI providers
        │
   (later) Flutter mobile app — same REST API
```

## Local Development (No Docker)

### 1. Install PostgreSQL

Download from https://www.postgresql.org/download/windows/

During install, note your `postgres` user password.

### 2. Create database

```powershell
psql -U postgres -f scripts/setup-postgres.sql
```

Or in pgAdmin: create database named `acadine`.

### 3. Configure connection (optional)

Set environment variables if not using defaults:

```
DB_URL=jdbc:postgresql://localhost:5432/acadine
DB_USER=postgres
DB_PASSWORD=your_password
```

### 4. Start backend

```powershell
cd backend
mvn spring-boot:run
```

Default profile: `local` (PostgreSQL)

### 5. Start frontend

```powershell
cd frontend
npm install
npm run dev
```

## Spring Profiles

| Profile | Database | Use case |
|---------|----------|----------|
| `local` (default) | PostgreSQL localhost | MVP development |
| `prod` | PostgreSQL (env vars) | Staging / production |
| `h2` | Embedded H2 file | Fallback without PostgreSQL |

## Module Map (Backend)

```
com.acadine.education
├── auth/           Spring Security + JWT
├── tenant/         Multi-tenant management
├── user/           Users + RBAC
├── student/        JPA entities + Flyway tables
├── teacher/
├── course/
├── subject/
├── batch/
├── attendance/
├── notice/
├── material/
├── dashboard/
└── common/         TenantContext, base entities
```

## Future Integrations

### Redis (cache)
- Session/token cache
- Rate limiting
- Pub/sub for notifications

### S3-compatible storage
- Study material file uploads
- Institute logos
- Student document storage

### AI (Gemini / OpenAI)
- Question generation
- Answer evaluation
- Analytics recommendations

### Flutter mobile
- Same `/api/v1` REST endpoints
- Teacher + Student portals on mobile
