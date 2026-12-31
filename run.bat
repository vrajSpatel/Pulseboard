@echo off
cd /d "%~dp0"

docker info >nul 2>&1
if errorlevel 1 (
  echo Docker is not running. Open Docker Desktop, wait until it says "running", then try again.
  pause
  exit /b 1
)

if not exist .env copy .env.example .env >nul

echo Starting Pulseboard. The first run downloads and builds everything, so give it a few minutes.
docker compose up -d --build --wait
if errorlevel 1 goto failed
docker compose exec -T app node server/scripts/seed.js --if-empty
if errorlevel 1 goto failed
docker compose exec -T app node server/scripts/simulate.js
if errorlevel 1 goto failed

echo.
echo Pulseboard: http://localhost:5050
echo Test inbox: http://localhost:8025
echo PM login:   pm@pulseboard.dev / biterun123
echo User login: user@pulseboard.dev / biterun123
echo.
start http://localhost:5050
echo Press any key to stop Pulseboard. Your data is kept.
pause >nul
docker compose stop
exit /b 0

:failed
echo Something went wrong. Run "docker compose logs app" to see why.
pause
exit /b 1
