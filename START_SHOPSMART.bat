@echo off
echo Starting ShopSmart Backend and Frontend...
start "ShopSmart Backend" cmd /k "cd /d %~dp0backend && npm start"
timeout /t 3 /nobreak >nul
start "ShopSmart Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
echo Both servers started! Open http://localhost:5173 in your browser.
