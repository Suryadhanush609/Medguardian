# MedGuardian Frontend Launcher
# This script starts all three frontend applications in separate PowerShell windows

Write-Host "🚀 Starting MedGuardian Frontend Applications..." -ForegroundColor Cyan
Write-Host ""

# Get the script directory
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path

# Define app paths
$userAppPath = Join-Path $scriptPath "User"
$deliveryAppPath = Join-Path $scriptPath "Delivery_agent"
$pharmacistAppPath = Join-Path $scriptPath "pharamacist"

# Check if node_modules exist, if not, warn user
function Check-Dependencies {
    param($appPath, $appName)
    
    $nodeModulesPath = Join-Path $appPath "node_modules"
    if (-not (Test-Path $nodeModulesPath)) {
        Write-Host "⚠️  Warning: $appName dependencies not installed!" -ForegroundColor Yellow
        Write-Host "   Run 'npm install' in $appPath" -ForegroundColor Yellow
        Write-Host ""
    }
}

Check-Dependencies $userAppPath "User App"
Check-Dependencies $deliveryAppPath "Delivery Agent App"
Check-Dependencies $pharmacistAppPath "Pharmacist App"

# Start User App (Port 3001)
Write-Host "Starting User App on port 3001..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$userAppPath'; Write-Host '🧑 User App' -ForegroundColor Blue; npm run dev"

# Wait a moment
Start-Sleep -Seconds 1

# Start Delivery Agent App (Port 3002)
Write-Host "Starting Delivery Agent App on port 3002..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$deliveryAppPath'; Write-Host '🚚 Delivery Agent App' -ForegroundColor Blue; npm run dev"

# Wait a moment
Start-Sleep -Seconds 1

# Start Pharmacist App (Port 3003)
Write-Host "Starting Pharmacist App on port 3003..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$pharmacistAppPath'; Write-Host '💊 Pharmacist App' -ForegroundColor Blue; npm run dev"

Write-Host ""
Write-Host "✅ All applications started!" -ForegroundColor Cyan
Write-Host ""
Write-Host "Access the applications at:" -ForegroundColor White
Write-Host "  🧑 User App:           http://localhost:3001" -ForegroundColor Blue
Write-Host "  🚚 Delivery Agent App: http://localhost:3002" -ForegroundColor Blue
Write-Host "  💊 Pharmacist App:     http://localhost:3003" -ForegroundColor Blue
Write-Host ""
Write-Host "Press any key to exit this window..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
