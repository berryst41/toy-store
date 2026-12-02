@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0popup.ps1" -Install
timeout /t 5 >nul
