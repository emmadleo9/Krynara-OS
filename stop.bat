@echo off
setlocal
title Krynara-OS Stop
cd /d "%~dp0"

echo.
echo  =============================================================
echo   Krynara-OS Stop
echo   Stop launcher-owned processes
echo  =============================================================
echo.

powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0STOP-KRYNARA.ps1"
exit /b %ERRORLEVEL%
