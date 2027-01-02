@echo off
rem Starts the build with the rebuilt lift scene on http://localhost:4750/ - the main game on 4717 is not touched.
title Iney - new lift scene (Port 4750)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0v_lift\tools\serve.ps1" -Port 4750
if errorlevel 1 pause
