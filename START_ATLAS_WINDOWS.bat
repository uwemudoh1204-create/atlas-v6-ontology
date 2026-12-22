@echo off
cd /d "%~dp0"
title ATLAS V13 - ORBITAL INTELLIGENCE
color 0B
echo =====================================================
echo    ATLAS V13 / ORBITAL INTELLIGENCE
echo    Private local intelligence service
echo =====================================================
echo.
where py >nul 2>nul
if not errorlevel 1 goto runpy
where python >nul 2>nul
if not errorlevel 1 goto runpython
echo Python was not detected on this PC.
echo Download Python from https://www.python.org/downloads/
goto stopped
:runpy
py server.py
goto stopped
:runpython
python server.py
:stopped
echo.
echo ATLAS server stopped or could not start. Check any messages above.
pause
