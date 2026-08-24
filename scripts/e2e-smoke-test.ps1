# EDVANTA end-to-end smoke test (API + frontend routes)
$Base = "http://localhost:8080"
$Web = "http://localhost:3000"
$failures = @()
$passed = 0

function Test-Call {
  param([string]$Name, [scriptblock]$Block)
  try {
    & $Block | Out-Null
    Write-Host "PASS $Name" -ForegroundColor Green
    $script:passed++
  } catch {
    Write-Host "FAIL $Name :: $($_.Exception.Message)" -ForegroundColor Red
    $script:failures += $Name
  }
}

function Login {
  param([string]$Email, [string]$Password)
  $body = @{ email = $Email; password = $Password } | ConvertTo-Json
  $r = Invoke-RestMethod -Uri "$Base/api/v1/auth/login" -Method POST -ContentType "application/json" -Body $body
  if (-not $r.success) { throw $r.error.message }
  return @{ Token = $r.data.accessToken; User = $r.data.user }
}

function AuthGet {
  param([string]$Path, [string]$Token)
  return Invoke-RestMethod -Uri "$Base$Path" -Headers @{ Authorization = "Bearer $Token" }
}

function AuthPost {
  param([string]$Path, [string]$Token, [object]$Body)
  $json = $Body | ConvertTo-Json -Depth 6
  return Invoke-RestMethod -Uri "$Base$Path" -Method POST -ContentType "application/json" -Headers @{ Authorization = "Bearer $Token" } -Body $json
}

Write-Host "`n=== LOGINS ===" -ForegroundColor Cyan
$admin = Login "admin@edvanta.com" "admin123"
$teacher = Login "teacher@edvanta.com" "teacher123"
$student = Login "student@edvanta.com" "student123"
$parent = Login "parent@edvanta.com" "parent123"

Write-Host "`n=== ADMIN APIs ===" -ForegroundColor Cyan
Test-Call "Admin dashboard" { AuthGet "/api/v1/dashboard/admin" $admin.Token | Out-Null }
Test-Call "List students" { AuthGet "/api/v1/students?page=0&size=5" $admin.Token | Out-Null }
Test-Call "List teachers" { AuthGet "/api/v1/teachers" $admin.Token | Out-Null }
Test-Call "List courses" { AuthGet "/api/v1/courses" $admin.Token | Out-Null }
Test-Call "List batches" { AuthGet "/api/v1/batches" $admin.Token | Out-Null }
Test-Call "List exams" { AuthGet "/api/v1/exams" $admin.Token | Out-Null }
Test-Call "List notices" { AuthGet "/api/v1/notices" $admin.Token | Out-Null }
Test-Call "List materials" { AuthGet "/api/v1/materials" $admin.Token | Out-Null }
Test-Call "List fees" { AuthGet "/api/v1/fees" $admin.Token | Out-Null }
Test-Call "List assignments" { AuthGet "/api/v1/assignments" $admin.Token | Out-Null }
Test-Call "Institute profile" { AuthGet "/api/v1/institute/profile" $admin.Token | Out-Null }
Test-Call "Notifications" { AuthGet "/api/v1/notifications" $admin.Token | Out-Null }

Write-Host "`n=== ADMIN CREATE TEACHER & STUDENT ===" -ForegroundColor Cyan
$ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$newTeacher = $null
$newStudent = $null
Test-Call "Create teacher" {
  $newTeacher = AuthPost "/api/v1/teachers" $admin.Token @{
    name = "E2E Teacher $ts"
    email = "e2e.teacher.$ts@edvanta.com"
    mobile = "9876500001"
    qualification = "M.Sc"
    createLogin = $true
    password = "teacher123"
  }
  if (-not $newTeacher.data.id) { throw "No teacher id" }
}
Test-Call "Create student" {
  $batches = AuthGet "/api/v1/batches" $admin.Token
  $batchId = $batches.data[0].id
  $newStudent = AuthPost "/api/v1/students" $admin.Token @{
    name = "E2E Student $ts"
    email = "e2e.student.$ts@edvanta.com"
    mobile = "9876500002"
    parentMobile = "9876500003"
    batchId = $batchId
    createLogin = $true
    password = "student123"
  }
  if (-not $newStudent.data.id) { throw "No student id" }
}

Write-Host "`n=== TEACHER APIs ===" -ForegroundColor Cyan
Test-Call "Teacher dashboard" { AuthGet "/api/v1/dashboard/teacher" $teacher.Token | Out-Null }
Test-Call "Teacher batches" { AuthGet "/api/v1/batches" $teacher.Token | Out-Null }

Write-Host "`n=== STUDENT APIs ===" -ForegroundColor Cyan
$sid = $student.User.studentId
Test-Call "Student dashboard" { AuthGet "/api/v1/dashboard/student" $student.Token | Out-Null }
Test-Call "Student profile" { AuthGet "/api/v1/students/me" $student.Token | Out-Null }
Test-Call "Student attendance" { AuthGet "/api/v1/students/me/attendance" $student.Token | Out-Null }
Test-Call "Student results" { AuthGet "/api/v1/exams/students/$sid/results" $student.Token | Out-Null }
Test-Call "Student weak topics" { AuthGet "/api/v1/exams/students/$sid/weak-topics" $student.Token | Out-Null }
Test-Call "Student fees" { AuthGet "/api/v1/fees" $student.Token | Out-Null }
Test-Call "Student materials" { AuthGet "/api/v1/materials" $student.Token | Out-Null }
Test-Call "Student assignments" { AuthGet "/api/v1/assignments" $student.Token | Out-Null }
Test-Call "Student notices" { AuthGet "/api/v1/notices" $student.Token | Out-Null }

Write-Host "`n=== PARENT APIs ===" -ForegroundColor Cyan
Test-Call "Parent children" { AuthGet "/api/v1/parent/children" $parent.Token | Out-Null }
$children = AuthGet "/api/v1/parent/children" $parent.Token
if ($children.data.Count -gt 0) {
  $cid = $children.data[0].studentId
  Test-Call "Parent child dashboard" { AuthGet "/api/v1/parent/children/$cid/dashboard" $parent.Token | Out-Null }
}

Write-Host "`n=== PUBLIC REPORT ===" -ForegroundColor Cyan
Test-Call "Public report" {
  $results = AuthGet "/api/v1/exams/students/$sid/results" $student.Token
  $token = $results.data[0].publicReportToken
  if (-not $token) { throw "No report token" }
  Invoke-RestMethod -Uri "$Base/api/v1/public/reports/$token" | Out-Null
}

Write-Host "`n=== FRONTEND ROUTES ===" -ForegroundColor Cyan
$routes = @(
  "/", "/login", "/app", "/app/students", "/app/teachers", "/app/courses",
  "/app/batches", "/app/attendance", "/app/tests", "/app/fees", "/app/materials",
  "/app/notices", "/app/assignments", "/app/settings", "/app/results",
  "/app/my-batch", "/app/my-child", "/app/my-students"
)
foreach ($route in $routes) {
  Test-Call "GET $route" {
    $r = Invoke-WebRequest -Uri "$Web$route" -UseBasicParsing -TimeoutSec 20
    if ($r.StatusCode -ne 200) { throw "Status $($r.StatusCode)" }
  }
}

Write-Host "`n=== SUMMARY ===" -ForegroundColor Cyan
Write-Host "Passed: $passed"
Write-Host "Failed: $($failures.Count)"
if ($failures.Count -gt 0) {
  $failures | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
  exit 1
}
