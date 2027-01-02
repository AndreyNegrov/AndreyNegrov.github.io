@echo off
rem Starts the build with the rebuilt tablet scene ("the room listens") on http://localhost:4760/ - the main game on 4717 is not touched.
rem The browser opens straight at the new scene (?room=1). The whole chapter is at http://localhost:4760/
title Iney - new tablet scene (Port 4760)
start "" cmd /c "timeout /t 2 >nul & start http://localhost:4760/?room=1"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0v_tablet\tools\serve.ps1" -Port 4760 -NoOpen
if errorlevel 1 pause
