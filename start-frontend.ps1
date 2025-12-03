# Start Frontend Server
Write-Host "Starting Bearly Trading Frontend..." -ForegroundColor Green
Set-Location "$PSScriptRoot\bearly_trading_frontend"

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Start the development server
Write-Host "Starting Vite dev server on http://localhost:3001" -ForegroundColor Cyan
npm run dev
