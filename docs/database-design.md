# Database Design — Education Acadine Platform

> **Authoritative multi-tenancy design:** See [`multi-tenancy-architecture.md`](multi-tenancy-architecture.md) for ERD, isolation strategy, indexes, migrations, and scaling (10 → 1,000+ institutes).

## Strategy

- Single PostgreSQL database (Phase 1 — no database-per-institute)
- Shared schema with `tenant_id` on every tenant-owned table
- Composite indexes on `(tenant_id, ...)` for query performance
- Composite foreign keys to prevent cross-tenant references at DB level
- Backend enforces tenant isolation via JWT → TenantContext (never trust frontend `tenant_id`)

## Entity Relationship

```
TENANT
│
├── USERS
│
├── ROLES (enum in app, not separate table for MVP)
│
├── STUDENTS
│
├── TEACHERS
│
├── COURSES
│     │
│     └── SUBJECTS
│
├── BATCHES
│
├── BATCH_STUDENTS
│
├── ATTENDANCE
│
├── STUDY_MATERIAL
│
├── NOTICES
│
└── SETTINGS

Later:
├── FEES, PAYMENTS
├── ASSIGNMENTS
├── TESTS, RESULTS
├── ANALYTICS, NOTIFICATIONS

### Tenant-owned entities (mandatory tenant_id)

Student · Teacher · Course · Subject · Batch · Attendance · StudyMaterial · Notice · Assignment · Test · Result · Fee · Payment
```

## Core Tables

### tenants

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| name | VARCHAR(255) NOT NULL | Institute name |
| code | VARCHAR(20) UNIQUE NOT NULL | Short code e.g. VPA |
| logo_url | VARCHAR(500) | |
| primary_color | VARCHAR(7) | Hex e.g. #2563EB |
| email | VARCHAR(255) | |
| phone | VARCHAR(20) | |
| address | TEXT | |
| status | VARCHAR(20) | ACTIVE, INACTIVE, SUSPENDED |
| plan_id | BIGINT FK → plans | |
| subscription_status | VARCHAR(20) | TRIAL, ACTIVE, EXPIRED |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### plans

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| name | VARCHAR(100) | Starter, Growth, Pro |
| price | DECIMAL(10,2) | Monthly price |
| billing_cycle | VARCHAR(20) | MONTHLY, YEARLY |
| max_students | INT | |
| max_teachers | INT | |
| features | JSONB | Feature flags |
| status | VARCHAR(20) | ACTIVE, INACTIVE |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### users

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| tenant_id | BIGINT FK → tenants | NULL for SUPER_ADMIN |
| email | VARCHAR(255) NOT NULL | |
| password_hash | VARCHAR(255) NOT NULL | BCrypt |
| first_name | VARCHAR(100) | |
| last_name | VARCHAR(100) | |
| role | VARCHAR(30) NOT NULL | SUPER_ADMIN, INSTITUTE_ADMIN, TEACHER, STUDENT |
| status | VARCHAR(20) | ACTIVE, INACTIVE |
| last_login_at | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

**Unique:** `(tenant_id, email)` — same email allowed across tenants

### students

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| tenant_id | BIGINT NOT NULL FK → tenants | |
| user_id | BIGINT FK → users | Optional login account |
| name | VARCHAR(255) NOT NULL | |
| mobile | VARCHAR(20) | |
| parent_mobile | VARCHAR(20) | |
| batch_id | BIGINT FK → batches | |
| admission_date | DATE | |
| status | VARCHAR(20) | ACTIVE, INACTIVE, GRADUATED |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

**Index:** `(tenant_id, batch_id)`, `(tenant_id, status)`

### teachers

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| tenant_id | BIGINT NOT NULL FK → tenants | |
| user_id | BIGINT FK → users | Login account |
| name | VARCHAR(255) NOT NULL | |
| email | VARCHAR(255) | |
| mobile | VARCHAR(20) | |
| qualification | VARCHAR(255) | |
| status | VARCHAR(20) | ACTIVE, INACTIVE |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### courses

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| tenant_id | BIGINT NOT NULL FK → tenants | |
| name | VARCHAR(255) NOT NULL | |
| description | TEXT | |
| status | VARCHAR(20) | ACTIVE, INACTIVE |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### subjects

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| tenant_id | BIGINT NOT NULL FK → tenants | |
| course_id | BIGINT NOT NULL FK → courses | |
| name | VARCHAR(255) NOT NULL | |
| description | TEXT | |
| status | VARCHAR(20) | ACTIVE, INACTIVE |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### batches

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| tenant_id | BIGINT NOT NULL FK → tenants | |
| course_id | BIGINT NOT NULL FK → courses | |
| teacher_id | BIGINT FK → teachers | |
| name | VARCHAR(255) NOT NULL | |
| start_date | DATE | |
| end_date | DATE | |
| status | VARCHAR(20) | ACTIVE, COMPLETED, INACTIVE |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### batch_students

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| tenant_id | BIGINT NOT NULL FK → tenants | |
| batch_id | BIGINT NOT NULL FK → batches | |
| student_id | BIGINT NOT NULL FK → students | |
| enrolled_at | TIMESTAMPTZ | |
| status | VARCHAR(20) | ACTIVE, DROPPED |

**Unique:** `(tenant_id, batch_id, student_id)`

### attendance

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| tenant_id | BIGINT NOT NULL FK → tenants | |
| batch_id | BIGINT NOT NULL FK → batches | |
| student_id | BIGINT NOT NULL FK → students | |
| date | DATE NOT NULL | |
| status | VARCHAR(20) | PRESENT, ABSENT, LATE |
| marked_by | BIGINT FK → users | |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

**Unique:** `(tenant_id, batch_id, student_id, date)`

### study_material

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| tenant_id | BIGINT NOT NULL FK → tenants | |
| course_id | BIGINT FK → courses | |
| subject_id | BIGINT FK → subjects | |
| batch_id | BIGINT FK → batches | |
| title | VARCHAR(255) NOT NULL | |
| description | TEXT | |
| file_url | VARCHAR(500) | |
| uploaded_by | BIGINT FK → users | |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### notices

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| tenant_id | BIGINT NOT NULL FK → tenants | |
| title | VARCHAR(255) NOT NULL | |
| content | TEXT NOT NULL | |
| batch_id | BIGINT FK → batches | NULL = all students |
| published_by | BIGINT FK → users | |
| published_at | TIMESTAMPTZ | |
| status | VARCHAR(20) | DRAFT, PUBLISHED |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### refresh_tokens

| Column | Type | Notes |
|--------|------|-------|
| id | BIGSERIAL PK | |
| user_id | BIGINT NOT NULL FK → users | |
| token_hash | VARCHAR(255) NOT NULL | |
| expires_at | TIMESTAMPTZ NOT NULL | |
| revoked | BOOLEAN DEFAULT false | |
| created_at | TIMESTAMPTZ | |

## Sample Data

```sql
-- Tenants
101 | Valsad Physics Academy | VPA | ACTIVE
102 | Bright Classes         | BCA | ACTIVE

-- Students
id | tenant_id | name  | batch_id
1  | 101       | Rahul | 10
2  | 101       | Amit  | 10
3  | 102       | Priya | 20
4  | 102       | Neha  | 20
```

## Indexing Strategy

Every tenant-owned table:

```sql
CREATE INDEX idx_{table}_tenant_id ON {table}(tenant_id);
```

Composite indexes for common queries:

```sql
CREATE INDEX idx_students_tenant_batch ON students(tenant_id, batch_id);
CREATE INDEX idx_batches_tenant_course ON batches(tenant_id, course_id);
CREATE INDEX idx_attendance_tenant_batch_date ON attendance(tenant_id, batch_id, date);
```

## Migration to Database-Per-Tenant (Future)

When a large institute needs isolation:

1. Export all rows WHERE `tenant_id = X`
2. Create dedicated PostgreSQL database
3. Import data
4. Update `TenantResolver` to route tenant X to new datasource
5. No API or frontend changes required

The `tenant_id` column remains even in dedicated databases for consistency and potential re-consolidation.
