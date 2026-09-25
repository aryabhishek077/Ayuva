@echo off
title Ayuva React Frontend
echo ===================================================
echo Starting Ayuva React Frontend (Port 3000)...
echo ===================================================
cd /d "%~dp0frontend"
call npm.cmd run dev
pause
