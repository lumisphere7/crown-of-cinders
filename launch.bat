@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo.
  echo Node.js is required to play Crown of Cinders.
  echo Install Node.js 18 or newer from https://nodejs.org/ and try again.
  pause
  exit /b 1
)
if not exist "node_modules\express" (
  echo Installing server dependency ^(first launch only^)...
  call npm install --omit=dev
  if errorlevel 1 (
    echo.
    echo Failed to install dependencies. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo Starting Crown of Cinders at http://127.0.0.1:3000/
start "" "http://127.0.0.1:3000/"
node server.js
pause
