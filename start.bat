@echo off
chcp 65001 >nul
title Ziyo - backend + frontend
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo   [XATO] Node.js topilmadi. https://nodejs.org dan o'rnating.
  pause
  exit /b 1
)

rem Brauzerni 10 soniyadan keyin ochish (fon rejimida)
start "" /b cmd /c "timeout /t 10 /nobreak >nul & start http://localhost:3000"

rem Backend va frontend birga shu oynada ishlaydi. To'xtatish: Ctrl + C
call npm run dev
pause
