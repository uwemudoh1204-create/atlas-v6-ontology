@echo off
setlocal
cd /d "%~dp0"
title JARVIS optional offline voice setup
where py >nul 2>nul
if not errorlevel 1 (
  py -3 "%~dp0install_jarvis_voice.py"
  goto finished
)
python "%~dp0install_jarvis_voice.py"
:finished
pause
