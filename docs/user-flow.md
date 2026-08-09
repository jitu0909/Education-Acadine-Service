# User Flow — Education Acadine Platform

## 1. Institute Onboarding Flow

```
PUBLIC WEBSITE (yourapp.com)
         │
         ▼
  Register Institute
         │
         ▼
   Choose Plan (Starter / Growth / Pro)
         │
         ▼
      Payment (Phase 5 — stub in MVP)
         │
         ▼
   CREATE TENANT (tenants table)
         │
         ▼
   CREATE ADMIN USER (role: INSTITUTE_ADMIN)
         │
         ▼
     Admin Login
         │
         ▼
     Admin Dashboard
         │
    ┌────┼────┐
    ▼    ▼    ▼
 Course Teacher Student
    │    │    │
    └────┼────┘
         ▼
       Batch
         │
         ▼
   Assign Student → Batch
   Assign Teacher → Batch
```

## 2. Authentication Flow

```
User enters email + password
         │
         ▼
POST /api/auth/login
         │
         ▼
Spring Security validates credentials
         │
         ▼
Generate JWT with claims:
  - userId
  - role
  - tenantId (null for SUPER_ADMIN)
  - email
         │
         ▼
Generate refresh token (stored in DB)
         │
         ▼
Return { accessToken, refreshToken, user }
         │
         ▼
Frontend stores tokens
         │
         ▼
All API calls: Authorization: Bearer {accessToken}
         │
         ▼
Backend extracts tenantId from JWT
         │
         ▼
TenantContext.setTenantId(tenantId)
         │
         ▼
All queries filtered by tenant_id
```

## 3. Super Admin Flow

```
Login as SUPER_ADMIN
         │
         ▼
/super-admin/dashboard
         │
    ┌────┼────────┬──────────┐
    ▼    ▼        ▼          ▼
Institutes Plans Subscriptions Support
    │
    ▼
View all tenants (no tenant filter)
    │
    ▼
Activate / Deactivate institute
    │
    ▼
View usage stats
```

## 4. Institute Admin Flow

```
Login as INSTITUTE_ADMIN
         │
         ▼
/app/dashboard
  Shows: Students count, Teachers count,
         Courses, Batches, Recent activity
         │
    ┌────┼────────┬─────────┬──────────┐
    ▼    ▼        ▼         ▼          ▼
Students Teachers Courses  Batches  Settings
    │        │       │         │
    │        │       ▼         │
    │        │    Subjects     │
    │        │                 │
    └────────┴─────────────────┘
              │
              ▼
        Assign Student → Batch
        Assign Teacher → Batch
```

### Admin: Create Student

```
Students → Add Student
    │
    ▼
Form: name, mobile, parent mobile, batch
    │
    ▼
POST /api/students
    │
    ▼
Backend sets tenant_id from JWT (not from form)
    │
    ▼
Student appears in list
```

## 5. Teacher Flow (Phase 4)

```
Login as TEACHER
         │
         ▼
/app/dashboard (teacher view)
         │
    ┌────┼────────┬──────────┬─────────┐
    ▼    ▼        ▼          ▼         ▼
My Batches My Students Attendance Material Notices
    │
    ▼
Select Batch → Select Date
    │
    ▼
Mark Present / Absent for each student
    │
    ▼
Save attendance
```

## 6. Student Flow (Phase 4)

```
Login as STUDENT
         │
         ▼
/app/dashboard (student view)
         │
    ┌────┼────────┬──────────┬─────────┐
    ▼    ▼        ▼          ▼         ▼
My Batch Attendance Material Notices Results
```

## 7. Attendance Flow (Phase 2)

```
Admin or Teacher
      │
      ▼
Attendance → Select Batch
      │
      ▼
Select Date
      │
      ▼
List all students in batch
      │
      ▼
Toggle Present / Absent / Late
      │
      ▼
Save (bulk upsert)
      │
      ▼
Student sees updated attendance
```

## 8. Study Material Flow (Phase 2)

```
Teacher
  │
  ▼
Study Material → Select Course → Select Subject
  │
  ▼
Upload file + title + description
  │
  ▼
Material linked to course/subject/batch
  │
  ▼
Student sees material in their portal
```

## 9. Notice Flow (Phase 2)

```
Admin
  │
  ▼
Notices → Create Notice
  │
  ▼
Title + Content
  │
  ▼
Target: All Students OR Specific Batch
  │
  ▼
Publish
  │
  ▼
Teacher and Student see notice
```

## 10. Valsad Demo Flow (10 Minutes)

| Step | Action | Screen |
|------|--------|--------|
| 1 | Show platform landing page | Public website |
| 2 | Create institute "ABC Physics Classes" | Super Admin |
| 3 | Show admin dashboard with stats | Institute Admin |
| 4 | Create teacher "Rahul Sir — Physics" | Teachers |
| 5 | Create batch "12th Science — Morning" | Batches |
| 6 | Add 5 students to batch | Students |
| 7 | Teacher logs in | Teacher portal |
| 8 | Teacher takes attendance | Attendance |
| 9 | Student logs in | Student portal |
| 10 | Student sees attendance + material + notices | Student dashboard |

## 11. Role-Based UI Routing

```
Login success
      │
      ▼
Check user.role
      │
  ┌───┼───────┬─────────┐
  ▼   ▼       ▼         ▼
SUPER  INSTITUTE TEACHER STUDENT
ADMIN  _ADMIN
  │       │       │        │
  ▼       ▼       ▼        ▼
/super  /app    /app     /app
-admin  (admin  (teacher (student
        view)   view)    view)
```

Same `/app` route, different sidebar items and dashboard based on role.
