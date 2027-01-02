@echo off
rem Starts the build with the rebuilt polygraph scene on http://localhost:4740/ - the main game on 4717 is not touched.
title Iney - new polygraph scene (Port 4740)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0v_polygraph\tools\serve.ps1" -Port 4740
if errorlevel 1 pause
