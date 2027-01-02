@echo off
rem Starts the v6 build (rebuilt hospital scene) on http://localhost:4725/ - the main game on 4717 is not touched.
title Iney v6 - new hospital scene (Port 4725)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0v6\tools\serve.ps1" -Port 4725
if errorlevel 1 pause
