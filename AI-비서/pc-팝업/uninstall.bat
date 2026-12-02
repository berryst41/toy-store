@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0popup.ps1" -Uninstall
timeout /t 3 >nul
