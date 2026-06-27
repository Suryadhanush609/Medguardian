# Quick fix script for backend services
Write-Host "Fixing backend service issues..." -ForegroundColor Cyan

# 1. Ensure .env files exist with correct RabbitMQ credentials
Write-Host "`n1. Creating/updating .env files..." -ForegroundColor Yellow
$services = @('user-service', 'pharmacy-service', 'order-service', 'delivery-service')
foreach ($svc in $services) {
    if (Test-Path "$svc\.env.example") {
        Copy-Item "$svc\.env.example" "$svc\.env" -Force
        Write-Host "  ✓ Updated $svc/.env" -ForegroundColor Green
    }
}

# 2. Install missing dependencies
Write-Host "`n2. Installing missing packages..." -ForegroundColor Yellow
Set-Location "pharmacy-service"
if (-not (Test-Path "node_modules\jsonwebtoken")) {
    Write-Host "  Installing jsonwebtoken in pharmacy-service..." -ForegroundColor White
    npm install jsonwebtoken --silent
    Write-Host "  ✓ Installed jsonwebtoken" -ForegroundColor Green
}
Set-Location ".."

Write-Host "`n✅ All fixes applied!" -ForegroundColor Green
Write-Host "`nYou can now restart the services:" -ForegroundColor Cyan
Write-Host "  .\start-backend.ps1" -ForegroundColor White
Write-Host "`nOr manually restart nodemon in each service window (type 'rs' and Enter)" -ForegroundColor Yellow
