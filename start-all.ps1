#!/usr/bin/env powershell

# MedGuardian - Complete Startup Script

Write-Host "`n╔════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║  🏥 MedGuardian - Complete System Startup             ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Configuration
$projectRoot = "c:\Users\surya\Documents\BACKUP-6-3-FUNNNNNNN\medguardian"

Write-Host "📋 Starting all services...`n" -ForegroundColor Yellow

# Function to start process in new window
function Start-InNewWindow {
    param(
        [string]$Title,
        [string]$WorkingDir,
        [string]$Command
    )
    
    $pinfo = New-Object System.Diagnostics.ProcessStartInfo
    $pinfo.FileName = "powershell.exe"
    $pinfo.Arguments = "-NoExit -Command `"cd '$WorkingDir'; $Command`""
    $pinfo.UseShellExecute = $true
    $pinfo.CreateNoWindow = $false
    $pinfo.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Normal
    
    $p = [System.Diagnostics.Process]::Start($pinfo)
    Write-Host "✓ Started: $Title (PID: $($p.Id))" -ForegroundColor Green
    
    return $p
}

# Terminal 1: Backend API (Docker)
Write-Host "1️⃣  Starting Backend API (Docker Compose)..." -ForegroundColor Cyan
Start-InNewWindow -Title "Backend API" -WorkingDir $projectRoot -Command "docker-compose up --build"
Start-Sleep -Seconds 3

# Terminal 2: User Portal
Write-Host "2️⃣  Starting User Portal..." -ForegroundColor Cyan
Start-InNewWindow -Title "User Portal (3001)" -WorkingDir "$projectRoot\frontend\User" -Command "npx vite --port 3001 --host"
Start-Sleep -Seconds 2

# Terminal 3: Driver Portal
Write-Host "3️⃣  Starting Driver Portal..." -ForegroundColor Cyan
Start-InNewWindow -Title "Driver Portal (3002)" -WorkingDir "$projectRoot\frontend\Delivery_agent" -Command "npx vite --port 3002 --host"
Start-Sleep -Seconds 2

# Terminal 4: Pharmacist Portal (Static HTTP Server)
Write-Host "4️⃣  Starting Pharmacist Portal..." -ForegroundColor Cyan
Start-InNewWindow -Title "Pharmacist Portal (3003)" -WorkingDir "$projectRoot\frontend\pharmacist_page" -Command "npx http-server . -p 3003 -c-1"
Start-Sleep -Seconds 2

Write-Host "`n" -ForegroundColor Cyan
Write-Host "╔════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║         ✅ ALL SERVICES STARTED SUCCESSFULLY          ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "📍 ACCESS YOUR PORTALS:`n" -ForegroundColor Yellow
Write-Host "  👤 User Portal:       " -NoNewline
Write-Host "http://localhost:3001`n" -ForegroundColor Green

Write-Host "  💊 Pharmacist Portal: " -NoNewline
Write-Host "http://localhost:3003`n" -ForegroundColor Green

Write-Host "  🚗 Driver Portal:     " -NoNewline
Write-Host "http://localhost:3002`n" -ForegroundColor Green

Write-Host "  🔧 Backend API:       " -NoNewline
Write-Host "http://localhost:5000`n" -ForegroundColor Green

Write-Host "`n🔑 TEST CREDENTIALS:`n" -ForegroundColor Cyan
Write-Host "  Users:     rajesh@example.com / password123" -ForegroundColor Yellow
Write-Host "  Pharmacist: anil.pharma@example.com / password123" -ForegroundColor Yellow
Write-Host "  Driver:    ravi.delivery@example.com / password123`n" -ForegroundColor Yellow

Write-Host "⚠️  KEEP ALL WINDOWS OPEN - DO NOT CLOSE THEM`n" -ForegroundColor Red

Read-Host "Press Enter to exit (this will close all services)"
