# Push to GitHub and trigger Vercel production deploy (correct Git author required).
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

& (Join-Path $PSScriptRoot "setup-git-author.ps1")

$status = git status --porcelain
if ($status -match '^(M|A|\?\?)') {
  $tracked = git status --porcelain | Where-Object { $_ -notmatch '^\?\? prod-startup-test' }
  if ($tracked) {
    git add backend frontend .github .githooks .cursor scripts
    git commit -m "Deploy Phase 1 QA bug fixes to production."
  }
}

git push origin main
Write-Host ""
Write-Host "Pushed to GitHub. Vercel will deploy from main (author: jitu0909)." -ForegroundColor Green
Write-Host "Frontend: https://edvexa.vercel.app" -ForegroundColor Cyan
Write-Host "Check Vercel dashboard for build status." -ForegroundColor Yellow
Write-Host ""
Write-Host "Backend (Render): ensure edvexa-api service exists and is linked to this repo." -ForegroundColor Yellow
