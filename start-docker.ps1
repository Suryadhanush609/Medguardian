#!/usr/bin/env powershell

# MedGuardian Docker Quick Start Script

Write-Host "`n" -ForegroundColor Cyan
Write-Host "╔════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║         🏥 MedGuardian - Docker Quick Start               ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host "`n"

# Check prerequisites
Write-Host "📋 Checking Prerequisites..." -ForegroundColor Yellow

$dockerInstalled = docker --version 2>$null
if ($dockerInstalled) {
    Write-Host "✓ Docker installed: $dockerInstalled" -ForegroundColor Green
} else {
    Write-Host "✗ Docker not found. Please install Docker Desktop." -ForegroundColor Red
    exit 1
}

$composeInstalled = docker-compose --version 2>$null
if ($composeInstalled) {
    Write-Host "✓ Docker Compose installed: $composeInstalled" -ForegroundColor Green
} else {
    Write-Host "✗ Docker Compose not found." -ForegroundColor Red
    exit 1
}

$nodeInstalled = node --version 2>$null
if ($nodeInstalled) {
    Write-Host "✓ Node.js installed: $nodeInstalled" -ForegroundColor Green
} else {
    Write-Host "✗ Node.js not found. Please install Node.js." -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ All prerequisites met!`n" -ForegroundColor Green

# Get current directory
$currentDir = Get-Location
Write-Host "📁 Current directory: $currentDir" -ForegroundColor Cyan

# Check if docker-compose.yml exists
if (-not (Test-Path "docker-compose.yml")) {
    Write-Host "`n✗ docker-compose.yml not found in current directory!" -ForegroundColor Red
    Write-Host "📍 Please run this script from: c:\Users\surya\Documents\BACKUP-6-3-FUNNNNNNN\medguardian" -ForegroundColor Yellow
    exit 1
}

Write-Host "`n🚀 Starting Docker Compose..." -ForegroundColor Cyan
Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

# Start Docker Compose
docker-compose up --build

Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "`n✅ Docker Compose started!`n" -ForegroundColor Green

Write-Host "📋 NEXT STEPS:" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

Write-Host "`n1️⃣  KEEP THIS TERMINAL OPEN (Docker containers running)`n" -ForegroundColor Yellow

Write-Host "2️⃣  OPEN 3 NEW TERMINALS for frontends:`n" -ForegroundColor Yellow

Write-Host "   Terminal 2 - User Portal (Port 3001):" -ForegroundColor Cyan
Write-Host "   " -NoNewline
Write-Host "cd frontend/User && npm install && npm run dev`n" -ForegroundColor Green

Write-Host "   Terminal 3 - Pharmacist Portal (Port 3003):" -ForegroundColor Cyan
Write-Host "   " -NoNewline
Write-Host "cd frontend/pharmacist_page && npm install && npm run dev`n" -ForegroundColor Green

Write-Host "   Terminal 4 - Driver Portal (Port 3002):" -ForegroundColor Cyan
Write-Host "   " -NoNewline
Write-Host "cd frontend/Delivery_agent && npm install && npm run dev`n" -ForegroundColor Green

Write-Host "3️⃣  ACCESS PORTALS IN BROWSER:`n" -ForegroundColor Yellow
Write-Host "   User Portal:       " -NoNewline
Write-Host "http://localhost:3001`n" -ForegroundColor Green
Write-Host "   Pharmacist Portal: " -NoNewline
Write-Host "http://localhost:3003`n" -ForegroundColor Green
Write-Host "   Driver Portal:     " -NoNewline
Write-Host "http://localhost:3002`n" -ForegroundColor Green

Write-Host "`n4️⃣  TEST CREDENTIALS:`n" -ForegroundColor Yellow

Write-Host "   User: " -NoNewline
Write-Host "rajesh@example.com" -ForegroundColor Green
Write-Host " / password123"

Write-Host "   Pharmacist: " -NoNewline
Write-Host "anil.pharma@example.com" -ForegroundColor Green
Write-Host " / password123"

Write-Host "   Driver: " -NoNewline
Write-Host "ravi.delivery@example.com" -ForegroundColor Green
Write-Host " / password123`n"

Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "`n✅ Ready to test! Check your browser.`n" -ForegroundColor Green
