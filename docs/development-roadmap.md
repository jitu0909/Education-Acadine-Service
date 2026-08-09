# Development Roadmap — Education Acadine Platform

## Build Order (Frozen)

```
PHASE 0  →  Architecture + Tenant + Authentication
PHASE 1  →  Super Admin + Institute Admin
PHASE 2  →  Students + Teachers + Courses + Subjects + Batches
PHASE 3  →  Attendance + Notices + Study Material
PHASE 4  →  Teacher Portal + Student Portal
PHASE 5  →  Fees + Payments
PHASE 6  →  Assignments + Tests + Results
PHASE 7  →  AI Question Generator + AI Evaluation
PHASE 8  →  Parent Portal + Notifications
PHASE 9  →  Mobile App + White Label + Advanced Analytics
```

## 1-Month Target

**Deliver:** Phase 0 → Phase 1 → Phase 2 → Phase 3 → basic Phase 4

Enough to demo at a Valsad coaching institute.

---

## Phase 0 — Product Foundation (2–3 days) ✅ IN PROGRESS

### Deliverables
- [x] Architecture documentation (`/docs`)
- [ ] Project scaffolding (backend + frontend)
- [ ] PostgreSQL schema (Flyway migrations)
- [ ] Docker Compose for local PostgreSQL
- [ ] Tenant context mechanism
- [ ] JWT authentication + refresh tokens
- [ ] RBAC (Spring Security)
- [ ] Design system foundation (Next.js)

### Exit Criteria
- Backend starts and connects to PostgreSQL
- Frontend starts with login page and dashboard shell
- JWT login works with tenant context
- Tenant filter enforced on all repository queries

---

## Phase 1 — SaaS + Admin MVP (Week 1–2)

### Backend
- [ ] Super Admin: tenant CRUD, plan CRUD
- [ ] Institute registration flow (create tenant + admin)
- [ ] User management
- [ ] Dashboard stats endpoint

### Frontend
- [ ] Login page with role-based redirect
- [ ] Super Admin: institutes list, create institute, plans
- [ ] Institute Admin: dashboard shell with sidebar
- [ ] Students CRUD
- [ ] Teachers CRUD
- [ ] Courses + Subjects CRUD
- [ ] Batches CRUD + assign students/teachers

### Exit Criteria
```
Create Institute → Create Admin → Admin Login →
Create Course → Create Subject → Create Teacher →
Create Batch → Create Student → Assign Student → Batch
```

---

## Phase 2 — Daily Operations (Week 3)

### Backend
- [ ] Attendance bulk save/retrieve
- [ ] Notices CRUD + publish
- [ ] Study material upload (file URL for MVP)

### Frontend
- [ ] Attendance page (batch + date picker + student list)
- [ ] Notices page (create + publish + list)
- [ ] Study material page (upload + list)

### Exit Criteria
- Admin marks attendance for a batch
- Admin publishes notice visible to students
- Teacher uploads study material

---

## Phase 3 — Demo Product (Week 4)

### Backend
- [ ] Teacher-scoped queries (my batches, my students)
- [ ] Student-scoped queries (my batch, my attendance)

### Frontend
- [ ] Teacher dashboard + sidebar
- [ ] Teacher: batches, attendance, material, notices
- [ ] Student dashboard + sidebar
- [ ] Student: batch, attendance, material, notices

### Exit Criteria
- Full 10-minute Valsad demo flow works end-to-end

---

## Phase 4 — Fees (Post-MVP)

- Fee structure per course/batch
- Student fee assignment
- Pending fees dashboard
- Payment recording (manual first, gateway later)
- Receipt generation

---

## Phase 5 — Academic System

- Assignments (create, submit, evaluate)
- Question bank
- Tests (online + offline)
- Results and report cards

---

## Phase 6 — AI

- AI question generator (teacher review workflow)
- AI answer evaluation (OCR + scoring + teacher review)
- Analytics: weak topics, recommendations

---

## Phase 7 — Parent Portal

- Parent login linked to student
- View: attendance, fees, results, homework, notices

---

## Phase 8 — Mobile + Scale

- Flutter mobile app (same backend)
- White label (custom domain per tenant)
- Advanced analytics dashboard
- Database-per-tenant for enterprise clients

---

## Sprint Plan (First 4 Weeks)

| Week | Focus | Key Deliverable |
|------|-------|-----------------|
| 1 | Phase 0 + Phase 1 start | Auth, tenant, super admin, admin shell |
| 2 | Phase 1 complete | Full admin CRUD for all core entities |
| 3 | Phase 2 | Attendance, notices, study material |
| 4 | Phase 3 + demo polish | Teacher + student portals, demo ready |

---

## Technical Debt to Avoid

1. Don't skip tenant filtering on any new entity
2. Don't hard-code pricing — use plans table
3. Don't build separate frontend apps per role
4. Don't accept tenant_id from frontend
5. Don't start with mobile or AI

## Definition of Done (Each Feature)

- [ ] Backend: entity, migration, repository, service, controller, DTOs
- [ ] Tenant filter applied automatically
- [ ] Role authorization checked
- [ ] Frontend: list page, create/edit form, delete confirmation
- [ ] Uses shared design system components
- [ ] Manual test against demo flow
