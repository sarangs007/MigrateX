@echo off
cd /d "%~dp0"
title MigrateX Development
echo ===================================================
echo Starting MigrateX API and frontend...
echo ===================================================
echo.

npm run dev:full

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Failed to start dev server.
    echo If node_modules is missing, please run 'npm install'.
    echo.
    pause
)
