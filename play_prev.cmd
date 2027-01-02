@echo off
rem Starts the PREVIOUS version of the game (before the chapter 1 rework) on http://localhost:4724/ - to compare with the new one.
title Iney - previous version (Port 4724)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0prev\tools\serve.ps1" -Port 4724
if errorlevel 1 pause
