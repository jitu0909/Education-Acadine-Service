# Product Requirements — Education Acadine Platform

## Vision

A multi-tenant Education SaaS platform for coaching institutes, schools, and academies. One codebase, one PostgreSQL database, tenant isolation via `tenant_id`.

## Target Market (Launch)

- **Geography:** Valsad, Gujarat (initial)
- **Customer:** Coaching institutes (10th–12th Science/Commerce, competitive exam prep)
- **First demo institute:** Valsad Physics Academy (example)

## Product Scope

### One Application, Role-Based Portals

| Portal | Route | Users | Phase |
|--------|-------|-------|-------|
| Public Website | `/` | Visitors | 1 |
| Super Admin | `/super-admin` | Platform owner | 1 |
| Institute Admin | `/app` | Institute owners/admins | 1 |
| Teacher | `/app` (role-based) | Teachers | 4 |
| Student | `/app` (role-based) | Students | 4 |
| Parent | `/app` (role-based) | Parents | 8 |

### MVP Goal (Month 1)

Deliver Phases 0–3 + basic Phase 4:

- Institute registration and admin onboarding
- Super Admin: institutes, plans, subscriptions
- Institute Admin: students, teachers, courses, subjects, batches
- Attendance, notices, study material
- Basic Teacher and Student portals

## Functional Requirements

### Phase 0 — Foundation
- [x] Architecture documentation
- [ ] JWT authentication with refresh tokens
- [ ] Role-based access control (RBAC)
- [ ] Tenant context (server-side, never from frontend)
- [ ] Shared PostgreSQL with `tenant_id` on all tenant-owned tables

### Phase 1 — SaaS + Admin MVP
- Login / logout
- Super Admin: dashboard, institutes, plans, subscriptions
- Institute Admin: dashboard, students, teachers, courses, subjects, batches
- End-to-end flow: Create Institute → Admin → Course → Subject → Teacher → Batch → Student → Assign

### Phase 2 — Daily Operations
- Attendance (batch + date + present/absent)
- Notices (batch or all students)
- Study material (course → subject → upload)

### Phase 3 — Demo Product
- Teacher portal: batches, students, attendance, material, notices
- Student portal: batch, attendance, material, notices

### Phase 4+ (Post-MVP)
- Fees and payments
- Assignments, tests, results
- AI question generation and evaluation
- Parent portal
- Mobile app (Flutter)
- White label and advanced analytics

## Non-Functional Requirements

### Security
- Tenant ID derived from authenticated JWT, never from request body/query
- All tenant-owned queries filtered by `tenant_id`
- RBAC enforced at API and UI layers
- Password hashing (BCrypt)

### Scalability
- Code designed for future database-per-tenant migration
- Tenant resolution abstracted behind `TenantContext` and `TenantResolver`
- Repository layer uses tenant-aware base classes

### Design System
- One sidebar, dashboard layout, table, form, modal/drawer style
- Tenant branding: logo, name, primary color from `tenants` table
- Responsive web-first (mobile app later)

### Performance (MVP)
- Support 50+ institutes on single PostgreSQL instance
- API response < 500ms for CRUD operations

## Out of Scope (Phase 0–3)

- Payment gateway integration
- Mobile native apps
- Parent portal
- AI features
- Email/SMS notifications (stub only)
- Multi-language support

## Success Criteria for Valsad Demo

1. Create institute "ABC Physics Classes" in 2 minutes
2. Admin creates teacher, batch, and 5 students
3. Teacher takes attendance for a batch
4. Student logs in and sees attendance + study material
5. Demo completes in under 10 minutes

## Roles

| Role | Code | Scope |
|------|------|-------|
| Super Admin | `SUPER_ADMIN` | Platform-wide, no tenant filter |
| Institute Admin | `INSTITUTE_ADMIN` | Single tenant, full institute management |
| Teacher | `TEACHER` | Single tenant, assigned batches |
| Student | `STUDENT` | Single tenant, own data only |

## Pricing Plans (Initial Examples)

| Plan | Max Students | Max Teachers | Price |
|------|-------------|--------------|-------|
| Starter | 100 | 10 | ₹999/mo |
| Growth | 500 | 25 | ₹1,999/mo |
| Pro | 1,500 | 50 | ₹3,999/mo |

*Pricing to be validated with Valsad institutes before launch.*
