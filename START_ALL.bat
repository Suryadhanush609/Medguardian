@echo off
REM Start all 4 services in separate windows

echo Starting MedGuardian Services...

REM Terminal 1: Backend
start cmd /k "cd /d C:\Users\surya\Documents\BACKUP-6-3-FUNNNNNNN\medguardian && docker-compose up --build"

REM Terminal 2: User Portal
start cmd /k "cd /d C:\Users\surya\Documents\BACKUP-6-3-FUNNNNNNN\medguardian\frontend\User && npx vite --port 3001 --host"

REM Terminal 3: Driver Portal
start cmd /k "cd /d C:\Users\surya\Documents\BACKUP-6-3-FUNNNNNNN\medguardian\frontend\Delivery_agent && npx vite --port 3002 --host"

REM Terminal 4: Pharmacist Portal
start cmd /k "cd /d C:\Users\surya\Documents\BACKUP-6-3-FUNNNNNNN\medguardian\frontend\pharmacist_page && npm run dev"

echo.
echo All services starting in separate windows...
echo Wait 30 seconds for all to load.
echo.
echo URLs:
echo User Portal: http://localhost:3001
echo Driver Portal: http://localhost:3002
echo Pharmacist Portal: http://localhost:3003
echo Backend API: http://localhost:5000
pause
