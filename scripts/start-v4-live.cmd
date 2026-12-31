@echo off
setlocal
cd /d "%~dp0.."
where node >nul 2>&1 || (echo Install Node.js 24 LTS first.& pause & exit /b 1)
call npm ci
if errorlevel 1 (pause & exit /b 1)
echo Open http://localhost:3000/?v4-live=1 in a dedicated test browser profile.
echo Use preview sync only. Do not connect a production progress account.
call npm run dev -- --mode hosted-sync-preview --host 127.0.0.1
pause
