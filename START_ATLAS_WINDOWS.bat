@echo off
setlocal
cd /d "%~dp0"
title ATLAS Research Studio - Private Server
where py >nul 2>&1
if %ERRORLEVEL% EQU 0 (
  echo Launching ATLAS at http://127.0.0.1:8765/
  py server.py
) else (
  echo Launching ATLAS at http://127.0.0.1:8765/
  python server.py
)
echo.
echo ATLAS server has stopped. Review any error messages above.
pause
