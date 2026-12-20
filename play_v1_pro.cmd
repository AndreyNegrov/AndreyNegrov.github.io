@echo off
rem Запускает переработанную полную первую версию «Позывной: Иней (v1_pro)» на http://localhost:4722/ (оригинал на 4717 не тронут).
title Iney v1_pro Noir Edition (Port 4722)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0v1_pro\tools\serve_v1pro.ps1"
if errorlevel 1 pause
