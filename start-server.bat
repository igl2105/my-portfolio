@echo off
setlocal
cd /d "%~dp0"
title Vatsal Flight - Local Server (http://127.0.0.1:3100)

echo Starting Vatsal Flight development server...
echo URL: http://127.0.0.1:3100
echo Press Ctrl+C to stop the server.
echo.

call npm run dev -- --hostname 127.0.0.1 --port 3100
if errorlevel 1 (
  echo.
  echo Server stopped with an error.
  pause
)
