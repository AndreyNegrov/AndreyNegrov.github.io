@echo off
rem Starts the combined build with all 5 reworked Chapter 1 scenes on http://localhost:4780/ - the main game on 4717 is not touched.
title Iney - all 5 reworked scenes (Port 4780)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0v_all\tools\serve.ps1" -Port 4780
if errorlevel 1 pause
