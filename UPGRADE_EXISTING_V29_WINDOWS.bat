@echo off
setlocal
cd /d "%~dp0"
title Upgrade working V29 to JARVIS V30
where py >nul 2>nul
if not errorlevel 1 (
  py -3 "%~dp0upgrade_existing_atlas.py"
  goto finished
)
python "%~dp0upgrade_existing_atlas.py"
:finished
pause
