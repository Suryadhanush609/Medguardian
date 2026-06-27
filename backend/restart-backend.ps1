# Quick Backend Restart Script
Write-Host "Restarting backend services..." -ForegroundColor Cyan

# Kill all node processes
Write-Host "Stopping all node processes..." -ForegroundColor Yellow
taskkill /F /IM node.exe /T 2>$null | Out-Null

Start-Sleep -Seconds 3

# Restart backend
Write-Host "Starting backend services..." -ForegroundColor Green
.\start-backend.ps1
