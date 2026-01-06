@echo off
echo ========================================
echo  Futsal Squad Hub - Starting Frontend Server
echo ========================================
echo.
echo Starting Frontend Server...
echo.

cd /d "%~dp0"
call npm run dev

pause