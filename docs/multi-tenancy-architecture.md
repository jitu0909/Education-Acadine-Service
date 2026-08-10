# Multi-Tenancy Architecture — Education Acadine Platform

**Phase 1 rule (frozen):** One PostgreSQL database, shared schema, `tenant_id` on every tenant-owned row. No database-per-institute in Phase 1.

**Stack:** PostgreSQL · JPA/Hibernate · Flyway · Spring Security + JWT

---

## 1. Database Architecture

### 1.1 Topology (Phase 1)

```
┌─────────────────────────────────────────────────────────────┐
│                    SINGLE POSTGRESQL DATABASE               │
│                         schema: public                      │
├─────────────────────────────────────────────────────────────┤
│  PLATFORM LAYER (no tenant_id or nullable tenant_id)        │
│    tenants · plans · subscriptions · users (platform)       │
├─────────────────────────────────────────────────────────────┤
│  TENANT DATA LAYER (tenant_id NOT NULL on every row)        │
│    students · teachers · courses · subjects · batches       │
│    attendance · study_material · notices                    │
│    assignments · tests · results · fees · payments        │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Table Classification

| Layer | Tables | `tenant_id` |
|-------|--------|-------------|
| **Platform** | `tenants`, `plans`, `tenant_subscriptions` | N/A (defines tenants) |
| **Identity** | `users`, `refresh_tokens` | Nullable on `users` (NULL = SUPER_ADMIN) |
| **Tenant-owned** | All business entities listed below | **NOT NULL, immutable after insert** |
| **Audit / junction** | `batch_students`, `test_submissions`, etc. | **NOT NULL** |

### 1.3 Tenant-Owned Entities (mandatory `tenant_id`)

Every row in these tables belongs to exactly one institute:

| Entity | Table | Phase |
|--------|-------|-------|
| Student | `students` | 1 |
| Teacher | `teachers` | 1 |
| Course | `courses` | 1 |
| Subject | `subjects` | 1 |
| Batch | `batches` | 1 |
| Attendance | `attendance` | 2 |
| StudyMaterial | `study_material` | 2 |
| Notice | `notices` | 2 |
| Assignment | `assignments` | 5 |
| Test | `tests` | 6 |
| Result | `results` | 6 |
| Fee | `fees` | 4 |
| Payment | `payments` | 4 |

Junction/child tables (`batch_students`, `assignment_submissions`, `test_questions`, etc.) also carry `tenant_id` even when derivable from a parent — this enables partition-friendly indexing and future sharding without joins at enforcement time.

### 1.4 Standard Column Contract

Every table includes audit fields. Tenant-owned tables add `tenant_id`.

```sql
-- Platform / identity base
id              BIGSERIAL PRIMARY KEY
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
created_by      BIGINT REFERENCES users(id)   -- optional Phase 1+
updated_by      BIGINT REFERENCES users(id)   -- optional Phase 1+

-- Tenant-owned extension
tenant_id       BIGINT NOT NULL REFERENCES tenants(id)
```

**Rules:**
- `tenant_id` is set server-side on INSERT (from `TenantContext`), never from request body
- `tenant_id` is **not updatable** after persist
- Soft deletes use `status` or `deleted_at`; hard deletes only via admin tooling

### 1.5 Referential Integrity Rules

Foreign keys enforce **intra-tenant** relationships:

```
students.batch_id  → batches.id   AND batches.tenant_id = students.tenant_id
subjects.course_id → courses.id    AND courses.tenant_id = subjects.tenant_id
attendance.student_id → students.id AND students.tenant_id = attendance.tenant_id
```

PostgreSQL composite FK pattern (recommended for critical paths):

```sql
FOREIGN KEY (tenant_id, batch_id)
  REFERENCES batches (tenant_id, id)
```

This prevents cross-tenant FK references at the database level, not only in application code.

### 1.6 Technology Binding

| Concern | Choice |
|---------|--------|
| RDBMS | PostgreSQL 16+ |
| ORM | Hibernate/JPA 6.x |
| Migrations | Flyway (versioned SQL, no `ddl-auto=create`) |
| Connection pool | HikariCP (Spring Boot default) |
| Transactions | `@Transactional` at service layer |
| IDs | `BIGSERIAL` (Phase 1); UUID optional for public APIs later |

---

## 2. Entity Relationship Design

### 2.1 High-Level ERD

```
                    ┌──────────┐
                    │  plans   │
                    └────┬─────┘
                         │
                    ┌────▼─────┐         ┌─────────────┐
                    │ tenants  │◄────────│ subscriptions│
                    └────┬─────┘         └─────────────┘
                         │
         ┌───────────────┼───────────────────────────────┐
         │               │                               │
    ┌────▼────┐     ┌────▼────┐                    ┌─────▼─────┐
    │  users  │     │ courses │                    │  teachers │
    └────┬────┘     └────┬────┘                    └─────┬─────┘
         │               │                               │
         │          ┌────▼────┐                          │
         │          │ subjects│                          │
         │          └────┬────┘                          │
         │               │                               │
         │          ┌────▼────┐◄─────────────────────────┘
         │          │ batches │
         │          └────┬────┘
         │         ┌─────┴─────┐
         │    ┌────▼────┐ ┌────▼──────────┐
         └───►│students │ │ batch_students │
              └────┬────┘ └───────────────┘
                   │
    ┌──────────────┼──────────────┬─────────────┬──────────────┐
    │              │              │             │              │
┌───▼───┐   ┌──────▼─────┐  ┌─────▼────┐ ┌─────▼────┐  ┌─────▼────┐
│attend-│   │study_      │  │ notices  │ │assign-   │  │  fees    │
│ance   │   │material    │  │          │ │ments     │  └────┬─────┘
└───────┘   └────────────┘  └──────────┘ └────┬─────┘       │
                                              │         ┌─────▼─────┐
                                         ┌────▼────┐    │ payments  │
                                         │  tests  │    └───────────┘
                                         └────┬────┘
                                              │
                                         ┌────▼────┐
                                         │ results │
                                         └─────────┘
```

### 2.2 Core Relationships

| From | To | Cardinality | Notes |
|------|-----|-------------|-------|
| Tenant | Student, Teacher, Course, … | 1:N | Root of all tenant data |
| Course | Subject | 1:N | Subject inherits `tenant_id` |
| Course | Batch | 1:N | Batch may assign Teacher |
| Batch | Student | N:M | Via `batch_students` |
| Batch | Attendance | 1:N | One row per student per date |
| Student | Payment | 1:N | Via Fee assignment |
| Test | Result | 1:N | One result per student per test |
| Assignment | Student | N:M | Via submissions table |

### 2.3 Identity Model

```
users
  tenant_id NULL     → SUPER_ADMIN (platform scope)
  tenant_id NOT NULL → INSTITUTE_ADMIN | TEACHER | STUDENT

students.user_id  → optional login link
teachers.user_id  → optional login link
```

A user always belongs to at most one tenant. Cross-tenant user accounts are separate rows.

### 2.4 Future Phase Tables (designed now, migrated later)

**Assignments (Phase 5)**
```
assignments (tenant_id, batch_id, subject_id, title, due_date, …)
assignment_submissions (tenant_id, assignment_id, student_id, …)
```

**Tests & Results (Phase 6)**
```
tests (tenant_id, batch_id, subject_id, …)
test_questions (tenant_id, test_id, …)
test_attempts (tenant_id, test_id, student_id, …)
results (tenant_id, student_id, test_id, marks, grade, …)
```

**Fees & Payments (Phase 4)**
```
fees (tenant_id, name, amount, course_id|batch_id, …)
student_fees (tenant_id, student_id, fee_id, amount_due, …)
payments (tenant_id, student_fee_id, amount, method, receipt_no, …)
```

All follow the same `tenant_id` + audit field contract.

---

## 3. Tenant Isolation Strategy

### 3.1 Golden Rule

> **Never trust `tenant_id` from the frontend.**  
> The authenticated user's tenant comes from JWT → Security Context → `TenantContext`.

### 3.2 Request Lifecycle

```
HTTP Request
     │
     ▼
JwtAuthenticationFilter
     │  Parse JWT → userId, role, tenantId
     ▼
TenantContext.setTenantId(jwt.tenantId)   // ThreadLocal
     │
     ▼
@PreAuthorize / role checks
     │
     ▼
Controller (DTOs have NO tenantId field for writes)
     │
     ▼
Service (@Transactional)
     │  Optional: validate parent entities belong to current tenant
     ▼
Repository
     │  WHERE tenant_id = TenantContext.getTenantId()
     ▼
PostgreSQL
     │
     ▼
TenantContext.clear()   // finally / filter cleanup
```

### 3.3 Enforcement Layers (defence in depth)

| Layer | Mechanism | Purpose |
|-------|-----------|---------|
| **1. API** | DTOs exclude `tenant_id` on create/update | Prevent client injection |
| **2. JWT** | `tenantId` claim issued at login only | Authoritative tenant source |
| **3. Entity** | `@PrePersist` on `BaseTenantEntity` sets `tenant_id` from context | Prevent ORM bypass |
| **4. Repository** | `TenantAwareRepository` default methods append tenant filter | Prevent developer omission |
| **5. Database** | Composite FKs `(tenant_id, id)` | Prevent cross-tenant FK at DB level |
| **6. Response** | Cross-tenant lookup returns **404** (not 403) | Prevent tenant enumeration |

### 3.4 Role-Based Tenant Scope

| Role | TenantContext | Query behaviour |
|------|---------------|-----------------|
| SUPER_ADMIN | `null` | Platform tables only; explicit tenant param for institute ops |
| INSTITUTE_ADMIN | `tenantId` from JWT | Full tenant scope |
| TEACHER | `tenantId` from JWT | Subset: assigned batches only (service-layer filter) |
| STUDENT | `tenantId` from JWT | Subset: own student record + batch (service-layer filter) |

Teacher/Student scoping is **additional** to tenant isolation — first filter by `tenant_id`, then by ownership.

### 3.5 Abstraction for Future Storage Change

Business logic must depend on interfaces, not on "one database" assumptions:

```
TenantContext          → current tenant ID (unchanged)
TenantResolver         → resolves tenant from JWT / subdomain / header
TenantConnectionProvider (future) → routes to correct DataSource
TenantAwareRepository  → same API; SQL or routing changes internally
```

When moving to database-per-tenant:
- `TenantConnectionProvider` selects datasource by `tenantId`
- Entities and services **unchanged**
- `tenant_id` column **retained** in dedicated DBs for consistency

---

## 4. Index Strategy

### 4.1 Principles

1. **Every tenant-owned table** has an index starting with `tenant_id`
2. **Composite indexes** match query patterns: `(tenant_id, …filter…, …sort…)`
3. **Unique constraints** always include `tenant_id` (except global platform uniques like `tenants.code`)
4. Avoid indexes that don't lead with `tenant_id` on tenant-owned tables — they cause full-table scans across all institutes

### 4.2 Mandatory Indexes (all tenant-owned tables)

```sql
CREATE INDEX idx_{table}_tenant_id ON {table}(tenant_id);
```

### 4.3 Composite Indexes by Entity

| Table | Index | Query pattern |
|-------|-------|---------------|
| `students` | `(tenant_id, batch_id)` | List students in batch |
| `students` | `(tenant_id, status)` | Active student counts |
| `students` | `(tenant_id, name varchar_pattern_ops)` | Name search (optional GIN/trgm) |
| `teachers` | `(tenant_id, status)` | Dashboard counts |
| `courses` | `(tenant_id, status)` | Active courses |
| `subjects` | `(tenant_id, course_id)` | Subjects per course |
| `batches` | `(tenant_id, course_id)` | Batches per course |
| `batches` | `(tenant_id, teacher_id)` | Teacher's batches |
| `batch_students` | `(tenant_id, batch_id)` | Roster lookup |
| `attendance` | `(tenant_id, batch_id, date)` | Daily attendance sheet |
| `study_material` | `(tenant_id, batch_id)` | Materials for batch |
| `study_material` | `(tenant_id, subject_id)` | Materials per subject |
| `notices` | `(tenant_id, status, published_at DESC)` | Published feed |
| `assignments` | `(tenant_id, batch_id, due_date)` | Upcoming assignments |
| `tests` | `(tenant_id, batch_id)` | Batch tests |
| `results` | `(tenant_id, student_id)` | Student report card |
| `fees` | `(tenant_id, batch_id)` | Fee structures |
| `payments` | `(tenant_id, student_id, created_at DESC)` | Payment history |

### 4.4 Unique Constraints (always tenant-scoped)

```sql
-- Attendance: one record per student per batch per day
UNIQUE (tenant_id, batch_id, student_id, date)

-- Batch enrollment
UNIQUE (tenant_id, batch_id, student_id)

-- User email within tenant
UNIQUE (tenant_id, email)

-- Payment receipt within tenant
UNIQUE (tenant_id, receipt_no)
```

### 4.5 Partial Indexes (at scale)

For large tables, partial indexes reduce size:

```sql
-- Active students only (most queries ignore INACTIVE)
CREATE INDEX idx_students_active_batch
  ON students(tenant_id, batch_id)
  WHERE status = 'ACTIVE';

-- Published notices only
CREATE INDEX idx_notices_published
  ON notices(tenant_id, published_at DESC)
  WHERE status = 'PUBLISHED';
```

Introduce when table exceeds ~1M rows or query plans show sequential scans.

### 4.6 Search at Scale

For student/name search across 1000+ institutes:
- Phase 1: `ILIKE` with `(tenant_id, name)` B-tree — sufficient up to ~100K students total
- Phase 2+: `pg_trgm` GIN index on `(tenant_id, name)` per table

---

## 5. Migration Strategy

### 5.1 Flyway Conventions

```
backend/src/main/resources/db/migration/
  V1__initial_schema.sql          -- Platform + Phase 1 core tables
  V2__phase2_operations.sql       -- Attendance, notices, material (if not in V1)
  V3__assignments_tests.sql       -- Phase 5-6
  V4__fees_payments.sql           -- Phase 4
  V5__composite_fk_constraints.sql
  V6__partial_indexes.sql         -- Scale optimizations
```

**Rules:**
- Never edit a applied migration — always add `V{n+1}__description.sql`
- One logical change per migration (easier rollback reasoning)
- Include `DOWN` notes in migration comments (Flyway doesn't auto-down)
- Test migrations against empty DB and against production snapshot copy

### 5.2 Migration Phases Aligned to Product

| Version | Scope | Tenant rule |
|---------|-------|-------------|
| V1 | `tenants`, `plans`, `users`, `students`, `teachers`, `courses`, `subjects`, `batches`, `batch_students` | All tenant-owned tables include `tenant_id NOT NULL` |
| V2 | `attendance`, `study_material`, `notices` | Same |
| V3 | `fees`, `student_fees`, `payments` | Same |
| V4 | `assignments`, `assignment_submissions` | Same |
| V5 | `tests`, `test_questions`, `test_attempts`, `results` | Same |
| V6 | Composite FKs, partial indexes, `pg_trgm` | Integrity + performance |

### 5.3 Zero-Downtime Guidelines (production)

1. **Additive first:** Add nullable columns → backfill → set NOT NULL in next migration
2. **No table locks on hot paths:** Use `CREATE INDEX CONCURRENTLY` for new indexes
3. **Expand-contract:** Add new column/table → dual-write → migrate data → remove old
4. **Tenant backfill:** When adding `tenant_id` to existing table (shouldn't happen in Phase 1), backfill per tenant in batches

### 5.4 Seed Data

| Data | Scope | Migration |
|------|-------|-----------|
| Plans (Starter/Growth/Pro) | Platform | V1 seed INSERT |
| Super Admin user | Platform | Application startup initializer (not Flyway) |
| Demo institute | Dev only | `R__dev_seed.sql` repeatable migration, profile-gated |

### 5.5 Environment Profiles

| Profile | Database | Flyway location |
|---------|----------|-----------------|
| local | PostgreSQL localhost | `db/migration/` |
| prod | Managed PostgreSQL | `db/migration/` |
| test | Testcontainers PostgreSQL | `db/migration/` |

Single migration set for all environments — no schema drift between dev and prod.

---

## 6. Scaling: 10 → 1,000+ Institutes

### 6.1 Scale Stages

```
Stage A: 10 institutes      ~500 students each     ~5K students total
Stage B: 100 institutes     ~500 students each     ~50K students total
Stage C: 500 institutes     ~500 students each     ~250K students total
Stage D: 1,000+ institutes  ~500–1500 each         ~500K–1.5M students total
```

Shared-schema PostgreSQL handles **Stage A through mid-Stage C** comfortably with proper indexing and connection pooling.

### 6.2 What Stays Constant (all stages)

- One codebase
- One deployment of Spring Boot + Next.js
- `tenant_id` on every tenant-owned row
- JWT → TenantContext → repository filter
- Flyway migrations

### 6.3 Stage A — 10 Institutes (Valsad launch)

| Component | Sizing |
|-----------|--------|
| PostgreSQL | Single instance, 2 vCPU, 4 GB RAM |
| Connections | HikariCP pool: 10–20 |
| Indexes | Mandatory composite indexes only |
| Backups | Daily automated |
| Expected load | < 100 concurrent users |

**Bottleneck risk:** Low. Focus on product, not infra.

### 6.4 Stage B — 100 Institutes

| Component | Action |
|-----------|--------|
| PostgreSQL | Scale to 4 vCPU, 16 GB RAM |
| Read replicas | Add 1 read replica for reporting/dashboard queries |
| Redis | Introduce for JWT blocklist, session cache, rate limiting |
| Connection pool | 30–50 connections per app instance |
| Monitoring | pg_stat_statements, slow query log > 200ms |
| Partial indexes | Add for `status = 'ACTIVE'` on students, notices |

**Query pattern:** 99% of queries filter by `tenant_id` first — composite indexes keep latency flat per tenant.

### 6.5 Stage C — 500 Institutes

| Component | Action |
|-----------|--------|
| App tier | Horizontal scale: 2–4 Spring Boot instances behind load balancer |
| PostgreSQL | Primary + 2 read replicas; consider PgBouncer for connection pooling |
| Partitioning | **Optional:** RANGE/LIST partition large tables by `tenant_id` hash |
| Archival | Move `attendance` / `payments` older than 2 years to archive tables |
| File storage | Move study material to S3 (already planned) — reduce DB bloat |
| Search | `pg_trgm` indexes for student name search |

**Estimated row counts (500 tenants × 500 students):**
- `students`: ~250K rows — trivial for PostgreSQL
- `attendance`: ~250K × 200 days = ~50M rows — **largest table**; index `(tenant_id, batch_id, date)` critical; consider partitioning

### 6.6 Stage D — 1,000+ Institutes

| Strategy | When | Impact |
|----------|------|--------|
| **Vertical PG scale** | First | Bigger primary, more RAM for cache |
| **Read replicas** | Dashboard/reporting load | Offload analytics |
| **Table partitioning** | `attendance`, `payments` > 50M rows | Partition by `tenant_id` or date |
| **Enterprise tier: DB-per-tenant** | Single institute > 5K students OR compliance requirement | `TenantConnectionProvider` routes one tenant to dedicated DB |
| **Caching** | Hot tenant data | Redis cache per tenant dashboard (TTL 60s) |
| **Async jobs** | Bulk imports, report generation | Queue (Redis/RabbitMQ) — later |

### 6.7 Why Shared Schema Scales to 1,000 Institutes

| Factor | Shared schema advantage |
|--------|------------------------|
| Migrations | **1** Flyway run, not 1000 |
| Backups | **1** backup strategy |
| Monitoring | **1** database to watch |
| Connection overhead | **1** pool, not 1000 |
| Cross-tenant analytics | Platform dashboards are simple SQL |
| Cost | Lowest infra cost until Stage D outliers |

**When shared schema stops being enough:**
- One tenant generates >30% of total write load
- Compliance requires physical isolation (GDPR, government institute)
- Single tenant > 10K concurrent users during exam window

**Then:** Migrate **that tenant only** to database-per-tenant via `TenantConnectionProvider` — no business logic rewrite.

### 6.8 Migration Path to Database-Per-Tenant (enterprise)

```
Step 1: Export  SELECT * FROM {table} WHERE tenant_id = X
Step 2: Create   dedicated PostgreSQL database acadine_tenant_X
Step 3: Import   same schema, same tenant_id column values
Step 4: Register tenant X in tenant_routing_config → datasource X
Step 5: TenantConnectionProvider routes tenant X requests
Step 6: API, frontend, JWT — unchanged
```

The `tenant_id` column stays in dedicated databases for:
- Consistent entity model
- Potential re-consolidation
- Cross-database analytics via federated queries (future)

### 6.9 Capacity Planning Reference

| Metric | 10 tenants | 100 tenants | 1,000 tenants |
|--------|-----------|-------------|---------------|
| Students (est.) | 5K | 50K | 500K |
| Attendance rows/yr | 1M | 10M | 100M |
| DB size (est.) | < 1 GB | 5–20 GB | 50–200 GB |
| API instances | 1 | 1–2 | 2–4 |
| PostgreSQL | 1 small | 1 medium + replica | 1 large + 2 replicas |

---

## Summary Checklist (Phase 1 implementation gate)

Before writing feature code, verify design satisfies:

- [ ] Every tenant-owned entity has `tenant_id BIGINT NOT NULL`
- [ ] `tenant_id` never accepted from API request body
- [ ] JWT → TenantContext → repository filter documented and enforced
- [ ] Composite unique constraints include `tenant_id`
- [ ] Composite indexes lead with `tenant_id`
- [ ] Flyway V1 creates platform + Phase 1 tables only
- [ ] Future entities (Assignment, Test, Result, Fee, Payment) documented with same contract
- [ ] `TenantConnectionProvider` abstraction documented for Stage D
- [ ] Cross-tenant access returns 404

---

## Related Documents

- [`database-design.md`](database-design.md) — Table-level column specs
- [`architecture.md`](architecture.md) — Application architecture
- [`infrastructure.md`](infrastructure.md) — Stack and deployment
- [`api-specification.md`](api-specification.md) — REST endpoints
