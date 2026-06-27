# Install dependencies for all backend services
Write-Host "Installing backend dependencies..." -ForegroundColor Cyan

$services = @(
    "user-service",
    "pharmacy-service", 
    "order-service",
    "delivery-service"
)

foreach ($service in $services) {
    Write-Host "`nInstalling $service..." -ForegroundColor Yellow
    Set-Location ".\$service"
    
    if (Test-Path "package.json") {
        npm install
        
        if (Test-Path ".env.example") {
            if (-not (Test-Path ".env")) {
                Write-Host "Creating .env file from .env.example..." -ForegroundColor Green
                Copy-Item ".env.example" ".env"
            }
        }
    }
    
    Set-Location ".."
}

Write-Host "`nAll backend services installed!" -ForegroundColor Green
Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "1. Start infrastructure: docker-compose up -d" -ForegroundColor White
Write-Host "2. Configure .env files in each service folder" -ForegroundColor White
Write-Host "3. Start all services: .\start-backend.ps1" -ForegroundColor White
