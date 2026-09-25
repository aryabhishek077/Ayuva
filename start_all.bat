@echo off
title Ayuva Full-Stack Launcher
echo ===================================================
echo Launching Ayuva Platform (Backend + Frontend)
echo ===================================================
start "Ayuva Backend" cmd /k "call "%~dp0start_backend.bat""
timeout /t 2 /nobreak > nul
start "Ayuva Frontend" cmd /k "call "%~dp0start_frontend.bat""
timeout /t 3 /nobreak > nul
echo.
echo Opening Ayuva in your default browser...
start http://localhost:3000
echo ===================================================
echo Ayuva is running!
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:3000
echo ===================================================
pause
