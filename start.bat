@echo off
echo ========================================
echo  Futsal Squad Hub - Starting Server
echo ========================================
echo.
echo Starting Backend and Frontend...
echo.

cd /d "%~dp0"
call npm run dev:all

pause

