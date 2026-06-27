# Start all backend services
Write-Host "Starting MedGuardian Backend Services..." -ForegroundColor Cyan

Write-Host "`nStarting backend services..." -ForegroundColor Green

# Get the backend directory path
$backendDir = $PSScriptRoot

# Start each service in a new PowerShell window
$services = @(
    @{Name="User Service"; Port=3001; Path="user-service"},
    @{Name="Pharmacy Service"; Port=3002; Path="pharmacy-service"},
    @{Name="Order Service"; Port=3003; Path="order-service"},
    @{Name="Delivery Service"; Port=3004; Path="delivery-service"}
)

foreach ($service in $services) {
    Write-Host "Starting $($service.Name) on port $($service.Port)..." -ForegroundColor Cyan
    $servicePath = Join-Path $backendDir $service.Path
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$servicePath'; npm install; npm run dev"
}

Write-Host "`nAll services started!" -ForegroundColor Green
Write-Host "`nService URLs:" -ForegroundColor Cyan
Write-Host "  User Service:     http://localhost:3001" -ForegroundColor White
Write-Host "  Pharmacy Service: http://localhost:3002" -ForegroundColor White
Write-Host "  Order Service:    http://localhost:3003" -ForegroundColor White
Write-Host "  Delivery Service: http://localhost:3004" -ForegroundColor White
Write-Host "`nInfrastructure:" -ForegroundColor Cyan
Write-Host "  MongoDB:   mongodb://localhost:27017" -ForegroundColor White
Write-Host "  Redis:     redis://localhost:6379" -ForegroundColor White
Write-Host "  RabbitMQ:  http://localhost:15672 (guest/guest)" -ForegroundColor White
Write-Host "`nPress Ctrl+C in each service window to stop" -ForegroundColor Yellow
