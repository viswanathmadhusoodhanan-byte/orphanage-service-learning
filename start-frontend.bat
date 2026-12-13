@echo off
title Orphanage HR Frontend Web App
echo ===================================================
echo  Starting Orphanage HR React Client (Port 5173)...
echo ===================================================
cd /d "%~dp0client"
npm.cmd run dev
pause
