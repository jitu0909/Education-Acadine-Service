# Education Acadine — Start (PostgreSQL + Java + Next.js)
# NO Docker required — install PostgreSQL locally first

$Root = $PSScriptRoot
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Education Acadine Platform" -ForegroundColor Cyan
Write-Host " Stack: PostgreSQL + Spring Boot + Next.js" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "`nPrerequisites:" -ForegroundColor Yellow
Write-Host "  1. PostgreSQL installed locally" -ForegroundColor Gray
Write-Host "  2. Database 'acadine' created (run scripts/setup-postgres.sql)" -ForegroundColor Gray
Write-Host "  3. Java 21 + Maven + Node.js installed" -ForegroundColor Gray

Write-Host "`n[1/2] Starting Java Backend (PostgreSQL, port 8080)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Root\backend'; Write-Host 'Spring Boot + PostgreSQL...'; mvn spring-boot:run -Dspring-boot.run.profiles=local"

Start-Sleep -Seconds 5

Write-Host "`n[2/2] Starting Frontend (Next.js, port 3000)..." -ForegroundColor Yellow
Set-Location "$Root\frontend"
if (-not (Test-Path "node_modules")) { npm install }
if (-not (Test-Path ".env.local")) {
    "NEXT_PUBLIC_API_URL=http://localhost:8080" | Out-File ".env.local" -Encoding utf8
}
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Root\frontend'; npm run dev"

Write-Host "`n========================================" -ForegroundColor Green
Write-Host " Open: http://localhost:3000" -ForegroundColor White
Write-Host " Login credentials (EDVANTA):" -ForegroundColor Green
Write-Host "   Super Admin  : superadmin@edvanta.com / admin123" -ForegroundColor White
Write-Host "   Institute    : admin@edvanta.com / admin123" -ForegroundColor White
Write-Host "   Teacher      : teacher@edvanta.com / teacher123" -ForegroundColor White
Write-Host "   Student      : student@edvanta.com / student123" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Green
pause
