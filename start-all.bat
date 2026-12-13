@echo off
title Orphanage Central HR System Launcher
echo ==========================================================
echo  Launching Centralized Orphanage HR Management System
echo ==========================================================
start "Orphanage HR Backend" cmd.exe /k "cd /d %~dp0server && npm.cmd start"
timeout /t 3 /nobreak >nul
start "Orphanage HR Frontend" cmd.exe /k "cd /d %~dp0client && npm.cmd run dev"
echo Both servers are launching!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
pause
