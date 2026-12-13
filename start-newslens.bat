@echo off
setlocal EnableExtensions DisableDelayedExpansion

if not exist "%~dp0backend\.venv\Scripts\python.exe" (
    echo The backend virtual environment is missing.
    goto setup_required
)
if not exist "%~dp0frontend\node_modules\.bin\vite.cmd" (
    echo The frontend dependencies are missing.
    goto setup_required
)
where node.exe >nul 2>&1
if errorlevel 1 (
    echo Node.js was not found on PATH.
    goto setup_required
)
where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo npm.cmd was not found on PATH.
    goto setup_required
)

start "NewsLens backend" /d "%~dp0backend" "%ComSpec%" /d /k .venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
if errorlevel 1 goto launch_failed
start "NewsLens frontend" /d "%~dp0frontend" "%ComSpec%" /d /k npm.cmd run dev
if errorlevel 1 goto launch_failed

echo NewsLens will be available at http://127.0.0.1:5173 once both servers are ready.
exit /b 0

:setup_required
echo Follow the Windows PowerShell setup in README.md, then run this script again.
pause
exit /b 1

:launch_failed
echo A server window could not be started. Check any window that opened for details.
pause
exit /b 1
