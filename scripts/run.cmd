@echo off
rem Runs the scraper from src (token.json, config.json and checkpoints are cwd-relative)
rem and appends all output to logs\scrape.log.
cd /d "%~dp0..\src" || exit /b 1
if not exist "..\logs" mkdir "..\logs"
echo ===== %DATE% %TIME% ===== >> "..\logs\scrape.log"
node index.js >> "..\logs\scrape.log" 2>&1
