@echo off
title Iney - new guard post (Port 4770)
start "" "http://localhost:4770/?go=gate"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0gate\tools\serve.ps1" -Port 4770 -NoOpen
if errorlevel 1 pause
