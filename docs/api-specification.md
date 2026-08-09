# API Specification — Education Acadine Platform

Base URL: `/api/v1`

All responses follow:

```json
{
  "success": true,
  "data": { },
  "message": "Optional message",
  "timestamp": "2026-08-09T12:00:00Z"
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email is required",
    "details": []
  },
  "timestamp": "2026-08-09T12:00:00Z"
}
```

## Authentication

All endpoints except public auth require:

```
Authorization: Bearer {accessToken}
```

Tenant ID is extracted from JWT — never passed as a query parameter for authorization.

---

## Auth Module

### POST /api/v1/auth/login

```json
// Request
{
  "email": "admin@valsadacademy.com",
  "password": "password123"
}

// Response
{
  "success": true,
  "data": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ...",
    "expiresIn": 3600,
    "user": {
      "id": 1,
      "email": "admin@valsadacademy.com",
      "firstName": "Admin",
      "lastName": "User",
      "role": "INSTITUTE_ADMIN",
      "tenantId": 101,
      "tenantName": "Valsad Physics Academy"
    }
  }
}
```

### POST /api/v1/auth/refresh

```json
// Request
{ "refreshToken": "eyJ..." }

// Response
{
  "success": true,
  "data": {
    "accessToken": "eyJ...",
    "expiresIn": 3600
  }
}
```

### POST /api/v1/auth/logout

Requires auth. Revokes refresh token.

### GET /api/v1/auth/me

Returns current authenticated user.

---

## Super Admin — Tenants

*Requires role: SUPER_ADMIN*

### GET /api/v1/admin/tenants

Query: `page`, `size`, `status`, `search`

### GET /api/v1/admin/tenants/{id}

### POST /api/v1/admin/tenants

```json
{
  "name": "ABC Physics Classes",
  "code": "APC",
  "email": "contact@abcphysics.com",
  "phone": "+919876543210",
  "planId": 1,
  "adminEmail": "admin@abcphysics.com",
  "adminPassword": "securePassword123",
  "adminFirstName": "Raj",
  "adminLastName": "Sharma"
}
```

Creates tenant + admin user atomically.

### PATCH /api/v1/admin/tenants/{id}/status

```json
{ "status": "ACTIVE" | "INACTIVE" | "SUSPENDED" }
```

---

## Super Admin — Plans

### GET /api/v1/admin/plans

### POST /api/v1/admin/plans

### PUT /api/v1/admin/plans/{id}

---

## Students

*Requires role: INSTITUTE_ADMIN (full), TEACHER (read assigned batches)*

### GET /api/v1/students

Query: `page`, `size`, `batchId`, `status`, `search`

Auto-filtered by tenant from JWT.

### GET /api/v1/students/{id}

### POST /api/v1/students

```json
{
  "name": "Rahul Patel",
  "mobile": "+919876543210",
  "parentMobile": "+919876543211",
  "batchId": 10,
  "admissionDate": "2026-06-01"
}
```

### PUT /api/v1/students/{id}

### DELETE /api/v1/students/{id}

Soft delete (status → INACTIVE).

---

## Teachers

### GET /api/v1/teachers

### GET /api/v1/teachers/{id}

### POST /api/v1/teachers

```json
{
  "name": "Rahul Sir",
  "email": "rahul@valsadacademy.com",
  "mobile": "+919876543210",
  "qualification": "M.Sc Physics",
  "createLogin": true,
  "password": "teacherPass123"
}
```

### PUT /api/v1/teachers/{id}

### DELETE /api/v1/teachers/{id}

---

## Courses

### GET /api/v1/courses

### POST /api/v1/courses

```json
{
  "name": "12th Science",
  "description": "Physics, Chemistry, Mathematics"
}
```

### PUT /api/v1/courses/{id}

### DELETE /api/v1/courses/{id}

---

## Subjects

### GET /api/v1/courses/{courseId}/subjects

### POST /api/v1/courses/{courseId}/subjects

```json
{
  "name": "Physics",
  "description": "NCERT + JEE preparation"
}
```

### PUT /api/v1/subjects/{id}

### DELETE /api/v1/subjects/{id}

---

## Batches

### GET /api/v1/batches

Query: `courseId`, `teacherId`, `status`

### POST /api/v1/batches

```json
{
  "courseId": 1,
  "teacherId": 5,
  "name": "Morning Batch — 12th Science",
  "startDate": "2026-06-01",
  "endDate": "2027-03-31"
}
```

### PUT /api/v1/batches/{id}

### POST /api/v1/batches/{id}/students

```json
{ "studentIds": [1, 2, 3] }
```

---

## Attendance (Phase 2)

### GET /api/v1/batches/{batchId}/attendance?date=2026-08-09

### POST /api/v1/batches/{batchId}/attendance

```json
{
  "date": "2026-08-09",
  "records": [
    { "studentId": 1, "status": "PRESENT" },
    { "studentId": 2, "status": "ABSENT" }
  ]
}
```

---

## Study Material (Phase 2)

### GET /api/v1/materials

Query: `courseId`, `subjectId`, `batchId`

### POST /api/v1/materials

```json
{
  "title": "Chapter 1 — Electrostatics Notes",
  "description": "Complete notes with solved examples",
  "courseId": 1,
  "subjectId": 3,
  "batchId": 10,
  "fileUrl": "https://storage.example.com/file.pdf"
}
```

---

## Notices (Phase 2)

### GET /api/v1/notices

### POST /api/v1/notices

```json
{
  "title": "Holiday Notice",
  "content": "Institute closed on 15th August.",
  "batchId": null,
  "status": "PUBLISHED"
}
```

---

## Dashboard

### GET /api/v1/dashboard/admin

Returns counts: students, teachers, courses, batches, recent activity.

### GET /api/v1/dashboard/teacher

Returns: my batches, today's attendance summary.

### GET /api/v1/dashboard/student

Returns: my batch, recent attendance, latest notices.

---

## HTTP Status Codes

| Code | Usage |
|------|-------|
| 200 | Success |
| 201 | Created |
| 400 | Validation error |
| 401 | Not authenticated |
| 403 | Not authorized (wrong role) |
| 404 | Resource not found (includes cross-tenant) |
| 409 | Conflict (duplicate email, etc.) |
| 500 | Server error |

## Pagination

```json
{
  "success": true,
  "data": {
    "content": [],
    "page": 0,
    "size": 20,
    "totalElements": 150,
    "totalPages": 8
  }
}
```

Query params: `page` (0-indexed), `size` (default 20), `sort` (e.g. `name,asc`).
