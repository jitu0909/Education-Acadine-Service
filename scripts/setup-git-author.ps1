# One-time per-machine setup for this repo: correct Git author + commit hooks.
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

git config user.email "jitdevasi8@gmail.com"
git config user.name "jitu0909"
git config core.hooksPath ".githooks"

Write-Host "Configured Git for EDVEXA in: $root" -ForegroundColor Green
Write-Host "  user.email  = jitdevasi8@gmail.com"
Write-Host "  user.name   = jitu0909"
Write-Host "  hooksPath   = .githooks"
Write-Host ""
Write-Host "Commits from this repo will now use the Vercel-linked author." -ForegroundColor Cyan
