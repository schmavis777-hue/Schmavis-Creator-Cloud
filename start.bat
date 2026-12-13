@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo  Erster Start: Abhaengigkeiten werden installiert ...
  call npm install || (pause & exit /b 1)
)
call npm start
