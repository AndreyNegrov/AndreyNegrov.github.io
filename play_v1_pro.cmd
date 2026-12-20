@echo off
rem Запускает основную версию «Позывной: Иней» на http://localhost:4722/ (старая версия доступна по адресу /old).
title Iney Noir Edition (Port 4722)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\serve.ps1" -Port 4722
if errorlevel 1 pause
