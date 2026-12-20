@echo off
rem Запускает новую продакшн-версию «Позывной: Иней v2» на http://localhost:4718/ (старая на 4717 не затрагивается).
title Iney v2 (Port 4718)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0v2\tools\serve_v2.ps1"
if errorlevel 1 pause
