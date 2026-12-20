@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Node.js 22.13+ is required: https://nodejs.org/
  pause
  exit /b 1
)
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)"
if errorlevel 1 (
  echo Please update Node.js to 22.13 or newer.
  pause
  exit /b 1
)
node --env-file-if-exists=.env.local scripts/launcher.mjs
if errorlevel 1 (
  echo Startup failed. Run npm.cmd run doctor for details.
  pause
  exit /b 1
)
exit /b 0
