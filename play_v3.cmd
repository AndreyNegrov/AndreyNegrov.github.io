@echo off
rem Запускает версию графического романа «Позывной: Иней v3» на http://localhost:4719/ (4717 и 4718 остаются нетронутыми).
title Iney v3 Graphic Novel (Port 4719)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0v3\tools\serve_v3.ps1"
if errorlevel 1 pause
