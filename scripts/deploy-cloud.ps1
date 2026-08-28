# EDVANTA cloud deploy helper — requires .env.deploy with tokens
param(
  [switch]$TestDbOnly
)

$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$envFile = Join-Path $root ".env.deploy"

if (-not (Test-Path $envFile)) {
  Write-Host "Missing .env.deploy — copy from Neon/Render/Vercel setup." -ForegroundColor Red
  exit 1
}

Get-Content $envFile | ForEach-Object {
  if ($_ -match '^\s*([^#=]+)=(.*)$') {
    [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
  }
}

Write-Host "=== Testing Neon PostgreSQL + Flyway migrations ===" -ForegroundColor Cyan
$java21 = "C:\Users\HP\AppData\Local\Programs\Eclipse Adoptium\jdk-21.0.9.10-hotspot"
if (Test-Path $java21) {
  $env:JAVA_HOME = $java21
  $env:Path = "$env:JAVA_HOME\bin;" + $env:Path
}

Set-Location (Join-Path $root "backend")
$proc = Start-Process -FilePath "mvn" -ArgumentList @(
  "spring-boot:run",
  "-Dspring-boot.run.profiles=prod",
  "-Dspring-boot.run.jvmArguments=-Dserver.port=8099"
) -PassThru -NoNewWindow -RedirectStandardOutput "$root\deploy-test.log" -RedirectStandardError "$root\deploy-test.err"

Start-Sleep -Seconds 90
try {
  $health = Invoke-RestMethod -Uri "http://localhost:8099/actuator/health" -TimeoutSec 15
  Write-Host "Backend + Neon OK: $($health.status)" -ForegroundColor Green
  $login = Invoke-RestMethod -Uri "http://localhost:8099/api/v1/auth/login" -Method POST -ContentType "application/json" -Body '{"email":"superadmin@edvanta.com","password":"admin123"}' -TimeoutSec 15
  Write-Host "Super admin login OK: $($login.data.user.role)" -ForegroundColor Green
} catch {
  Write-Host "Backend test failed: $($_.Exception.Message)" -ForegroundColor Red
  Get-Content "$root\deploy-test.err" -Tail 30
} finally {
  Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
}

if ($TestDbOnly) { exit 0 }

if (-not $env:RENDER_API_KEY -or -not $env:VERCEL_TOKEN) {
  Write-Host "`nNext: add RENDER_API_KEY and VERCEL_TOKEN to .env.deploy, then re-run." -ForegroundColor Yellow
  Write-Host "Render API: https://dashboard.render.com/u/settings#api-keys"
  Write-Host "Vercel token: https://vercel.com/account/tokens"
  exit 0
}

Write-Host "`n=== Deploy backend (Render) + frontend (Vercel) ===" -ForegroundColor Cyan
Write-Host "Run with tokens filled in .env.deploy — deployment via API/CLI in next step."
