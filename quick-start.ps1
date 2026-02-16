# N-VA Events - Quick Start Script
# Dit script helpt je om snel te testen

Write-Host "==================================" -ForegroundColor Yellow
Write-Host "N-VA Events - Quick Start" -ForegroundColor Yellow
Write-Host "==================================" -ForegroundColor Yellow
Write-Host ""

# Check PostgreSQL
Write-Host "1. Checking PostgreSQL..." -ForegroundColor Cyan
try {
    $pgService = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue
    if ($pgService) {
        Write-Host "    PostgreSQL service found" -ForegroundColor Green
        if ($pgService.Status -eq "Running") {
            Write-Host "    PostgreSQL is running" -ForegroundColor Green
        } else {
            Write-Host "    PostgreSQL is not running. Start it manually." -ForegroundColor Red
        }
    } else {
        Write-Host "    PostgreSQL not found. Install from: https://www.postgresql.org/download/windows/" -ForegroundColor Red
    }
} catch {
    Write-Host "   ? Could not check PostgreSQL status" -ForegroundColor Yellow
}

Write-Host ""

# Check Node.js
Write-Host "2. Checking Node.js..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "    Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "    Node.js not found. Install from: https://nodejs.org/" -ForegroundColor Red
}

Write-Host ""

# Check backend dependencies
Write-Host "3. Checking backend..." -ForegroundColor Cyan
if (Test-Path "backend/node_modules") {
    Write-Host "    Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "    Backend dependencies not installed" -ForegroundColor Red
    Write-Host "   Run: cd backend && npm install" -ForegroundColor Yellow
}

if (Test-Path "backend/.env") {
    Write-Host "    Backend .env file exists" -ForegroundColor Green
} else {
    Write-Host "    Backend .env file missing" -ForegroundColor Red
    Write-Host "   Run: cd backend && copy .env.example .env" -ForegroundColor Yellow
}

Write-Host ""

# Check frontend dependencies
Write-Host "4. Checking frontend..." -ForegroundColor Cyan
if (Test-Path "frontend/node_modules") {
    Write-Host "    Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "    Frontend dependencies not installed" -ForegroundColor Red
    Write-Host "   Run: cd frontend && npm install" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Yellow
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "==================================" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Setup database:" -ForegroundColor Cyan
Write-Host "   psql -U postgres -c 'CREATE DATABASE nva_events;'" -ForegroundColor White
Write-Host ""
Write-Host "2. Update backend/.env with your database password" -ForegroundColor Cyan
Write-Host ""
Write-Host "3. Run migrations:" -ForegroundColor Cyan
Write-Host "   cd backend && npm run migrate" -ForegroundColor White
Write-Host ""
Write-Host "4. Start backend:" -ForegroundColor Cyan
Write-Host "   cd backend && npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "5. Start frontend (in new terminal):" -ForegroundColor Cyan
Write-Host "   cd frontend && npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "6. Open browser: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "For detailed instructions, see:" -ForegroundColor Yellow
Write-Host "- SETUP_GUIDE.md (setup & configuration)" -ForegroundColor White
Write-Host "- DEPLOYMENT_GUIDE.md (testing & deployment)" -ForegroundColor White
Write-Host ""
