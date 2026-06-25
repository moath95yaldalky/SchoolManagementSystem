$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$nodeRoot = Resolve-Path (Join-Path $root ".tools\node-v24.14.0-win-x64")
$apiProject = Join-Path $root "src\SchoolManagementSystem.Api\SchoolManagementSystem.Api.csproj"
$webRoot = Join-Path $root "src\SchoolManagementSystem.Web"
$logRoot = Join-Path $root "logs"

New-Item -ItemType Directory -Force -Path $logRoot | Out-Null
$env:Path = "$($nodeRoot.Path);$env:Path"

$api = Start-Process `
    -FilePath "dotnet" `
    -ArgumentList @("run", "--project", $apiProject, "--no-build", "--launch-profile", "http") `
    -WorkingDirectory $root `
    -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $logRoot "api.out.log") `
    -RedirectStandardError (Join-Path $logRoot "api.err.log") `
    -PassThru

$web = Start-Process `
    -FilePath (Join-Path $nodeRoot.Path "npm.cmd") `
    -ArgumentList @("run", "dev", "--", "--host", "127.0.0.1") `
    -WorkingDirectory $webRoot `
    -WindowStyle Hidden `
    -RedirectStandardOutput (Join-Path $logRoot "web.out.log") `
    -RedirectStandardError (Join-Path $logRoot "web.err.log") `
    -PassThru

Write-Host "API started: http://localhost:5127 (PID $($api.Id))"
Write-Host "Web started: http://127.0.0.1:5173 (PID $($web.Id))"
Write-Host "Logs: $logRoot"
