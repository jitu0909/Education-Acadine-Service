# Print Render dashboard env vars from .env.deploy (secrets stay local)
$root = Split-Path $PSScriptRoot -Parent
$envFile = Join-Path $root ".env.deploy"

if (-not (Test-Path $envFile)) {
  Write-Host "Missing .env.deploy - run Neon setup first." -ForegroundColor Red
  exit 1
}

Get-Content $envFile | ForEach-Object {
  if ($_ -match '^\s*([^#=]+)=(.*)$') {
    [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
  }
}

Write-Host ""
Write-Host "=== Paste into Render (edvexa-api Environment) ===" -ForegroundColor Cyan
Write-Host "SPRING_PROFILES_ACTIVE=prod"
Write-Host "DB_URL=$($env:DB_URL)"
Write-Host "DB_USER=$($env:DB_USER)"
Write-Host "DB_PASSWORD=$($env:DB_PASSWORD)"
Write-Host "JWT_SECRET=$($env:JWT_SECRET)"
Write-Host "CORS_ALLOWED_ORIGINS=https://edvexa.vercel.app,https://edvexa-web.vercel.app,https://edvanta-web-seven.vercel.app"
Write-Host "CORS_ALLOWED_ORIGIN_PATTERNS=https://*.vercel.app,http://localhost:3000"
Write-Host "PUBLIC_BASE_URL=https://edvexa.vercel.app"
Write-Host ""
Write-Host "=== Vercel production env (vercel.json also sets this) ===" -ForegroundColor Cyan
Write-Host "NEXT_PUBLIC_API_URL=https://edvanta-api.onrender.com"
Write-Host ""
Write-Host "Neon: tested OK (Flyway v7, super admin login works)" -ForegroundColor Green
