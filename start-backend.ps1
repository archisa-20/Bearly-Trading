# Start Backend Server
Write-Host "Starting Bearly Trading Backend..." -ForegroundColor Green
Set-Location "$PSScriptRoot\bearly_trading_backend"

# Activate virtual environment if it exists
if (Test-Path "venv\Scripts\Activate.ps1") {
    Write-Host "Activating virtual environment..." -ForegroundColor Yellow
    .\venv\Scripts\Activate.ps1
}

# Set environment variable
$env:PYTHONPATH = (Get-Location).Path

# Start the FastAPI server
Write-Host "Starting FastAPI server on http://localhost:8000" -ForegroundColor Cyan
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
