@echo off
rem Запускает полноэкранную дождливую кино-версию «Позывной: Иней v5» на http://localhost:4721/ (соседние порты не тронуты).
title Iney v5 Full-Screen Noir (Port 4721)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0v5\tools\serve_v5.ps1"
if errorlevel 1 pause
