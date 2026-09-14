# Send 3 branded EDVEXA sample emails via Gmail SMTP (local smoke test before deploy)
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$backend = Join-Path $root "backend"
$java21 = "C:\Users\HP\AppData\Local\Programs\Eclipse Adoptium\jdk-21.0.9.10-hotspot"

if (-not (Test-Path $java21)) {
  Write-Host "Java 21 not found at $java21" -ForegroundColor Red
  exit 1
}

$env:JAVA_HOME = $java21
$env:Path = "$env:JAVA_HOME\bin;" + $env:Path

# Load optional secrets from gitignored .env.deploy
$envFile = Join-Path $root ".env.deploy"
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#=]+)=(.*)$') {
      $name = $matches[1].Trim()
      $value = $matches[2].Trim()
      if ($value) { [Environment]::SetEnvironmentVariable($name, $value, "Process") }
    }
  }
}

if (-not $env:SMTP_PASSWORD) {
  Write-Host "SMTP_PASSWORD is not set. Add Gmail app password to .env.deploy or set env vars." -ForegroundColor Red
  exit 1
}

if (-not $env:TEST_EMAIL_TO) {
  $env:TEST_EMAIL_TO = "jitdevasi8@gmail.com"
}

Write-Host "Sending EDVEXA email smoke test..." -ForegroundColor Cyan
Write-Host "  From: $($env:EMAIL_FROM)" -ForegroundColor DarkGray
Write-Host "  To:   $($env:TEST_EMAIL_TO)" -ForegroundColor DarkGray
Write-Host "  Host: $($env:SMTP_HOST):$($env:SMTP_PORT)" -ForegroundColor DarkGray

Set-Location $backend
mvn -q test -Dtest=EmailSmokeTest

if ($LASTEXITCODE -eq 0) {
  Write-Host ""
  Write-Host "Success — check inbox: $($env:TEST_EMAIL_TO)" -ForegroundColor Green
  Write-Host "You should see 3 emails:" -ForegroundColor Green
  Write-Host '  1. Attendance Update (absent alert)' -ForegroundColor DarkGray
  Write-Host '  2. Test Result (marks upload)' -ForegroundColor DarkGray
  Write-Host '  3. Password Reset' -ForegroundColor DarkGray
} else {
  Write-Host "Email smoke test failed — see errors above." -ForegroundColor Red
  exit $LASTEXITCODE
}
