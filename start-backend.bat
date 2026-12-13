@echo off
title Orphanage HR Backend Server
echo ===================================================
echo  Starting Orphanage HR Backend (Port 5000)...
echo ===================================================
cd /d "%~dp0server"
npm.cmd start
pause
