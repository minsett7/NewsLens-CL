@echo off
setlocal EnableExtensions DisableDelayedExpansion

set "NEWSLENS_LAUNCHER=%~dp0start-newslens.bat"
powershell.exe -NoProfile -NonInteractive -Command ^
    "$ErrorActionPreference = 'Stop';" ^
    "$marker = '/k call ' + [char]34 + $env:NEWSLENS_LAUNCHER + [char]34;" ^
    "$comparison = [StringComparison]::OrdinalIgnoreCase;" ^
    "$servers = @(Get-CimInstance Win32_Process -Filter 'Name = ''cmd.exe''' | Where-Object {" ^
    "    $_.CommandLine -and ($_.CommandLine.Trim().EndsWith($marker + ' --backend', $comparison) -or $_.CommandLine.Trim().EndsWith($marker + ' --frontend', $comparison))" ^
    "});" ^
    "if (!$servers.Count) { Write-Output 'No managed NewsLens servers found in this checkout.'; exit 0 };" ^
    "$failed = $false;" ^
    "foreach ($server in $servers) {" ^
    "    $live = Get-CimInstance Win32_Process -Filter ('ProcessId = ' + $server.ProcessId);" ^
    "    if (!$live -or $live.CreationDate -ne $server.CreationDate -or $live.CommandLine -cne $server.CommandLine) { continue };" ^
    "    taskkill.exe /PID $live.ProcessId /T /F | Out-Null;" ^
    "    if ($LASTEXITCODE -ne 0) { $failed = $true }" ^
    "};" ^
    "if ($failed) { Write-Error 'One or more NewsLens server windows could not be closed.'; exit 1 };" ^
    "Write-Output 'NewsLens stopped.'"
exit /b %ERRORLEVEL%
