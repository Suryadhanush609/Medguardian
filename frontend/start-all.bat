@echo off
echo ========================================
echo MedGuardian Frontend - Quick Start
echo ========================================
echo.
echo This will start all three frontend applications:
echo - User App (Port 3001)
echo - Delivery Agent App (Port 3002)
echo - Pharmacist App (Port 3003)
echo.
echo Press Ctrl+C to cancel, or
pause

echo.
echo Starting applications...
echo.

start "User App - Port 3001" cmd /k "cd User && npm run dev"
timeout /t 2 /nobreak >nul

start "Delivery Agent - Port 3002" cmd /k "cd Delivery_agent && npm run dev"
timeout /t 2 /nobreak >nul

start "Pharmacist - Port 3003" cmd /k "cd pharamacist && npm run dev"

echo.
echo ========================================
echo All applications started!
echo ========================================
echo.
echo Access the applications at:
echo   User App:           http://localhost:3001
echo   Delivery Agent App: http://localhost:3002
echo   Pharmacist App:     http://localhost:3003
echo.
echo Close this window when done.
pause
