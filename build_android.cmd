@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo === Building CALLSIGN: INEY Android APK (Tauri 2) ===
if "%~1"=="debug" (
  call npm run android:build
  if not errorlevel 1 copy /Y "src-tauri\gen\android\app\build\outputs\apk\universal\debug\app-universal-debug.apk" "Iney-Android-debug.apk" >nul
) else if "%~1"=="dev" (
  call npm run android:dev
) else (
  call npm run android:release
  if not errorlevel 1 copy /Y "src-tauri\gen\android\app\build\outputs\apk\universal\release\app-universal-release.apk" "Iney-Android.apk" >nul
)
if errorlevel 1 (
  echo.
  echo [ERROR] Android build failed. See output above.
  pause
  exit /b 1
)
echo.
echo [OK] APK ready in src-tauri\gen\android\app\build\outputs\apk\
pause
