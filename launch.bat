@echo off
cd /d "%~dp0"
py -3 server.py %*
if errorlevel 1 (
  echo.
  echo If Python is not installed, install Python 3 and try again.
  pause
)
