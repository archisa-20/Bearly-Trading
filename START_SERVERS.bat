@echo off
echo ========================================
echo  BEARLY TRADING - Starting Servers
echo ========================================
echo.

REM Start Backend in new window
echo Starting Backend Server...
start "Bearly Trading - Backend" powershell -NoExit -ExecutionPolicy Bypass -File "%~dp0start-backend.ps1"

REM Wait 3 seconds
timeout /t 3 /nobreak >nul

REM Start Frontend in new window
echo Starting Frontend Server...
start "Bearly Trading - Frontend" powershell -NoExit -ExecutionPolicy Bypass -File "%~dp0start-frontend.ps1"

echo.
echo ========================================
echo  Servers are starting...
echo  Backend:  http://localhost:8000
echo  Frontend: http://localhost:3001
echo ========================================
echo.
echo Press any key to exit this window...
pause >nul
