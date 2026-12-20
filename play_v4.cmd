@echo off
rem Запускает тактильную шпионскую консоль «Позывной: Иней v4» на http://localhost:4720/ (4717, 4718 и 4719 остаются нетронутыми).
title Iney v4 Tactical Console (Port 4720)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0v4\tools\serve_v4.ps1"
if errorlevel 1 pause
