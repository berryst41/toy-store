@echo off
conhost.exe --headless powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0popup.ps1" -Install
start "" "%USERPROFILE%\Desktop"
echo OK
timeout /t 3 >nul
