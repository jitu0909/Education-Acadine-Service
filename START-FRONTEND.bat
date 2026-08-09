@echo off
cd /d "%~dp0frontend"
if not exist node_modules (
    echo Installing npm packages...
    call npm install
)
if not exist .env.local (
    echo NEXT_PUBLIC_API_URL=http://localhost:8080> .env.local
)
echo Starting Next.js frontend on http://localhost:3000
call npm run dev
pause
