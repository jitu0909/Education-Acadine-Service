# Deploy EDVEXA frontend to Vercel production (uses .env.deploy VERCEL_TOKEN)
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$envFile = Join-Path $root ".env.deploy"

if (-not (Test-Path $envFile)) {
  Write-Host "Missing .env.deploy — add VERCEL_TOKEN from https://vercel.com/account/tokens" -ForegroundColor Red
  exit 1
}

Get-Content $envFile | ForEach-Object {
  if ($_ -match '^\s*([^#=]+)=(.*)$') {
    [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
  }
}

if (-not $env:VERCEL_TOKEN) {
  Write-Host "VERCEL_TOKEN is empty in .env.deploy" -ForegroundColor Red
  Write-Host "Create a token at https://vercel.com/account/tokens then re-run." -ForegroundColor Yellow
  exit 1
}

Set-Location $root
Write-Host "Building and deploying frontend to Vercel production..." -ForegroundColor Cyan
Write-Host "(Vercel project Root Directory is 'frontend' — deploy from repo root, not frontend/)" -ForegroundColor DarkGray
npx vercel deploy --prod --yes --token $env:VERCEL_TOKEN
Write-Host "Done. If edvexa.vercel.app still shows old UI, run:" -ForegroundColor Green
Write-Host "  npx vercel alias set <deployment-url> edvexa.vercel.app --token `$env:VERCEL_TOKEN" -ForegroundColor DarkGray
Write-Host "Then hard-refresh https://edvexa.vercel.app (Ctrl+Shift+R)" -ForegroundColor Green
