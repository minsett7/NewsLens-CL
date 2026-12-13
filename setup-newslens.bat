@echo off
setlocal EnableExtensions DisableDelayedExpansion

if not "%~2"=="" (
    echo Usage: setup-newslens.bat [path-to-python.exe]
    exit /b 1
)
set "NEWSLENS_PYTHON=%~f1"
set "NEWSLENS_PYTHON_CHECK=import struct, sys; sys.exit(sys.version_info[:2] != (3, 11) or struct.calcsize('P') != 8)"

node.exe -e "const [major, minor] = process.versions.node.split('.').map(Number); process.exit(major === 24 || (major === 22 && minor >= 13) ? 0 : 1)" >nul 2>&1
if errorlevel 1 goto node_required
where.exe npm.cmd >nul 2>&1
if errorlevel 1 goto node_required

pushd "%~dp0backend"
if errorlevel 1 goto setup_failed
call :prepare_venv
if errorlevel 1 goto install_failed
echo Installing Python dependencies and the English spaCy model...
".venv\Scripts\python.exe" -m pip install -r requirements.txt -r requirements-dev.txt -r requirements-model.txt
if errorlevel 1 goto install_failed
popd

pushd "%~dp0frontend"
if errorlevel 1 goto setup_failed
echo Installing frontend dependencies from package-lock.json...
call npm.cmd ci --include=dev
if errorlevel 1 goto install_failed
popd

echo Setup complete. Run start-newslens.bat to start both servers.
exit /b 0

:prepare_venv
if defined NEWSLENS_PYTHON goto supplied_python
if exist ".venv\Scripts\python.exe" (
    ".venv\Scripts\python.exe" -c "%NEWSLENS_PYTHON_CHECK%" >nul 2>&1
    if not errorlevel 1 exit /b 0
)

py.exe -3.11 -c "%NEWSLENS_PYTHON_CHECK%" >nul 2>&1
if not errorlevel 1 (
    py.exe -3.11 -m venv .venv
    exit /b
)

python.exe -c "%NEWSLENS_PYTHON_CHECK%" >nul 2>&1
if not errorlevel 1 (
    python.exe -m venv .venv
    exit /b
)
echo Install 64-bit Python 3.11 or pass its python.exe path to this script.
exit /b 1

:supplied_python
"%NEWSLENS_PYTHON%" -c "%NEWSLENS_PYTHON_CHECK%" >nul 2>&1
if errorlevel 1 (
    echo The supplied path must point to a 64-bit Python 3.11 executable.
    exit /b 1
)
"%NEWSLENS_PYTHON%" -m venv .venv
exit /b

:node_required
echo Install Node.js 22.13 or later in the 22 series, or Node.js 24, with npm on PATH.
exit /b 1

:install_failed
popd
:setup_failed
echo Setup stopped. Check the error above, then rerun setup-newslens.bat.
exit /b 1
