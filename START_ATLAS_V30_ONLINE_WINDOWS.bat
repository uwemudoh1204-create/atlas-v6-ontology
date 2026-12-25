@echo off
setlocal
cd /d "%~dp0"
title ATLAS V30 - JARVIS ONLINE
where py >nul 2>nul
if not errorlevel 1 (
  py -3 "%~dp0launch_cloud.py"
  goto finished
)
python "%~dp0launch_cloud.py"
:finished
pause
