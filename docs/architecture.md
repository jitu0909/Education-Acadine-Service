# Architecture — Education Acadine Platform

## Overview

```
                         USERS
                           │
                           ▼
                    Next.js Frontend
                           │
          ┌────────────────┼─────────────────┐
          │                │                 │
       Public           Admin             Teacher
       Website          Portal             Portal
                           │
                       Student
                        Portal
                           │
                           ▼
                    REST API / HTTPS
                           │
                           ▼
                 Spring Boot Backend
                           │
        ┌──────────────────┼───────────────────┐
        │                  │                   │
 Spring Security       Tenant Context      Services
        │                  │                   │
        └──────────────────┼───────────────────┘
                           │
                           ▼
                      PostgreSQL
                           │
      ┌────────────────────┼────────────────────┐
      │                    │                    │
 tenant_id=101        tenant_id=102        tenant_id=103
      │                    │                    │
 Valsad Academy       ABC Classes        Bright Academy
```

## Multi-Tenancy Strategy

> Full specification: [`multi-tenancy-architecture.md`](multi-tenancy-architecture.md)

### Phase 1: Shared Database, Shared Schema

- **One** PostgreSQL database
- **One** Spring Boot application
- **One** Next.js application
- Every tenant-owned row has `tenant_id`
- Backend always filters by tenant from JWT

### Future Evolution: Database-Per-Tenant

The codebase is designed so migration is possible without rewriting business logic:

| Abstraction | Purpose |
|-------------|---------|
| `TenantContext` | Holds current tenant ID for the request |
| `TenantResolver` | Resolves tenant from JWT (today) or subdomain (future) |
| `TenantAwareRepository` | All queries include tenant filter |
| `BaseTenantEntity` | All entities carry `tenant_id` |
| `DataSourceRouter` (future) | Route to tenant-specific DB when needed |

## Technology Stack

| Component | Choice | Status |
|-----------|--------|--------|
| Database | PostgreSQL | Active |
| Backend | Spring Boot + Java 21 | Active |
| ORM | Hibernate/JPA | Active |
| Migration | Flyway | Active |
| Frontend | Next.js + TypeScript | Active |
| UI | Tailwind + shadcn/ui | Active |
| Authentication | Spring Security + JWT | Active |
| Cache | Redis | Later |
| File storage | S3-compatible | Later |
| AI | Gemini/OpenAI | Later |
| Mobile | Flutter | Later |

See [`infrastructure.md`](infrastructure.md) for setup guide.

## Backend Module Structure

```
com.acadine.education
├── EducationApplication.java
├── auth/           # Login, JWT, refresh token
├── tenant/         # Tenant CRUD, context, resolver
├── user/           # User management, RBAC
├── student/
├── teacher/
├── course/
├── subject/
├── batch/
├── attendance/
├── material/
├── notice/
├── subscription/   # Plans, subscriptions
└── common/
    ├── config/     # Security, CORS, Jackson
    ├── context/    # TenantContext
    ├── entity/     # BaseTenantEntity, BaseEntity
    ├── repository/ # TenantAwareRepository
    ├── exception/  # Global exception handler
    ├── dto/        # ApiResponse, PageResponse
    └── security/   # JWT filter, UserPrincipal
```

Each feature module follows:

```
student/
├── controller/
├── service/
├── repository/
├── entity/
├── dto/
├── mapper/
└── exception/
```

## Frontend Structure

```
frontend/src/
├── app/
│   ├── (public)/         # Landing, pricing, register
│   ├── login/
│   ├── super-admin/
│   └── app/              # Institute admin, teacher, student
├── components/
│   ├── ui/               # Design system primitives
│   └── layout/           # Sidebar, DashboardLayout, Header
├── features/
│   ├── students/
│   ├── teachers/
│   ├── courses/
│   ├── batches/
│   ├── attendance/
│   ├── materials/
│   └── notices/
├── services/             # API client
├── hooks/                # useAuth, useTenant
├── lib/                  # Utils, constants
└── types/                # Shared TypeScript types
```

## Request Flow

```
Client Request
      │
      ▼
JwtAuthenticationFilter
      │  Extract userId, role, tenantId from JWT
      ▼
TenantContextFilter
      │  Set TenantContext.setTenantId(tenantId)
      ▼
Spring Security Authorization
      │  Check role permissions
      ▼
Controller → Service → Repository
      │
      ▼
SQL: WHERE tenant_id = :currentTenantId
      │
      ▼
TenantContext.clear()  (finally block)
```

## Security Architecture

### JWT Claims

```json
{
  "sub": "user-uuid",
  "role": "INSTITUTE_ADMIN",
  "tenantId": 101,
  "email": "admin@valsadacademy.com",
  "iat": 1234567890,
  "exp": 1234571490
}
```

### Rules

1. **Never** accept `tenant_id` from frontend for authorization
2. Super Admin requests have `tenantId: null` — bypass tenant filter
3. All other roles must have a valid `tenantId` in JWT
4. Repository layer enforces tenant filter automatically
5. Cross-tenant access returns 404 (not 403) to prevent enumeration

## Deployment Architecture (MVP)

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Vercel    │     │   Railway/  │     │  PostgreSQL │
│  (Next.js)  │────▶│   Render    │────▶│  (Managed)  │
│             │     │ (Spring Boot)│     │             │
└─────────────┘     └─────────────┘     └─────────────┘
```

Local development uses Docker Compose for PostgreSQL.

## Design Principles

1. **Tenant-first:** Build tenant isolation before any CRUD feature
2. **Modular monolith:** One deployable backend, clear module boundaries
3. **Convention over configuration:** Base classes handle tenant filtering
4. **Future-proof:** Abstractions allow DB-per-tenant without API changes
5. **One design system:** Consistent UI across all portals
