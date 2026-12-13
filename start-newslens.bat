@echo off
setlocal EnableExtensions DisableDelayedExpansion

if /i "%~1"=="--backend" goto run_backend
if /i "%~1"=="--frontend" goto run_frontend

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

rem stop-newslens.bat identifies these windows by launcher path and subcommand.
start "NewsLens backend" "%ComSpec%" /d /k call "%~f0" --backend
if errorlevel 1 goto launch_failed
start "NewsLens frontend" "%ComSpec%" /d /k call "%~f0" --frontend
if errorlevel 1 goto launch_failed

echo NewsLens will be available at http://127.0.0.1:5173 once both servers are ready.
exit /b 0

:setup_required
echo Run setup-newslens.bat, then run this script again.
pause
exit /b 1

:launch_failed
echo A server window could not be started. Check any window that opened for details.
pause
exit /b 1

:run_backend
pushd "%~dp0backend" || exit /b 1
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
exit /b

:run_frontend
pushd "%~dp0frontend" || exit /b 1
call npm.cmd run dev
exit /b
