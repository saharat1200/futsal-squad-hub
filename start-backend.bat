@echo off
echo ========================================
echo  Futsal Squad Hub - Starting Backend Server
echo ========================================
echo.
echo Starting Backend Server...
echo.

cd /d "%~dp0"
call npm run dev:server

pause