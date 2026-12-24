@echo off
setlocal
cd /d "%~dp0"
title ATLAS V29 - JARVIS LIVE
set "ATLAS_OLLAMA_MODEL=qwen2.5:1.5b-instruct-q4_K_M"
set "ATLAS_PORT=8809"
set "ATLAS_V29=1"
set "ATLAS_TAVILY_PROMPT=1"
where py >nul 2>nul
if not errorlevel 1 (
  py -3 "%~dp0launch_local_ai.py"
  goto finished
)
python "%~dp0launch_local_ai.py"
:finished
echo.
echo ATLAS stopped or setup ended. Read any messages above.
pause
