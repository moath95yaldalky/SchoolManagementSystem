param(
    [string]$PublishRoot = "",
    [string]$TargetRoot = "C:\inetpub\SchoolManagementSystem",
    [string]$SqlServer = "localhost",
    [string]$Configuration = "Release",
    [switch]$SkipNpmInstall
)

$ErrorActionPreference = "Stop"

$SolutionRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
if ([string]::IsNullOrWhiteSpace($PublishRoot)) {
    $PublishRoot = Join-Path $SolutionRoot "artifacts\iis"
}

$SolutionFile = Join-Path $SolutionRoot "SchoolManagementSystem.slnx"
$WebRoot = Join-Path $SolutionRoot "src\SchoolManagementSystem.Web"
$ApiProject = Join-Path $SolutionRoot "src\SchoolManagementSystem.Api\SchoolManagementSystem.Api.csproj"
$WorkerProject = Join-Path $SolutionRoot "src\SchoolManagementSystem.Worker\SchoolManagementSystem.Worker.csproj"
$NodeRoot = Join-Path $SolutionRoot ".tools\node-v24.14.0-win-x64"
$NpmPath = Join-Path $NodeRoot "npm.cmd"
$CreateDatabaseScript = Join-Path $SolutionRoot "scripts\sql\create-databases.sql"
$SchoolSchemaScript = Join-Path $SolutionRoot "scripts\sql\create-school-erd-schema.sql"

function Write-Section([string]$message) {
    Write-Host ""
    Write-Host "== $message ==" -ForegroundColor Cyan
}

function Write-Info([string]$message) {
    Write-Host "   $message"
}

function Write-Ok([string]$message) {
    Write-Host "OK $message" -ForegroundColor Green
}

function Write-Warn([string]$message) {
    Write-Host "WARN $message" -ForegroundColor Yellow
}

function Assert-Administrator {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = [Security.Principal.WindowsPrincipal]::new($identity)
    if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        throw "Run this script from an elevated Administrator terminal."
    }

    Write-Ok "Running with Administrator privileges."
}

function Assert-PathExists([string]$path, [string]$description) {
    if (-not (Test-Path $path)) {
        throw "$description not found: $path"
    }

    Write-Ok "$description found: $path"
}

function Invoke-External {
    param(
        [string]$Description,
        [string]$FilePath,
        [string[]]$Arguments,
        [string]$WorkingDirectory = $SolutionRoot
    )

    Write-Info $Description
    Push-Location $WorkingDirectory
    try {
        & $FilePath @Arguments
        if ($LASTEXITCODE -ne 0) {
            throw "$Description failed with exit code $LASTEXITCODE."
        }
    }
    finally {
        Pop-Location
    }
}

function Assert-CommandAvailable([string]$name, [string]$description) {
    $command = Get-Command $name -ErrorAction SilentlyContinue
    if (-not $command) {
        throw "$description is missing. Command not found: $name"
    }

    Write-Ok "$description found: $($command.Source)"
}

function Test-DotNetPrerequisites {
    $sdks = dotnet --list-sdks
    if (-not ($sdks | Select-String -Pattern "^10\.")) {
        throw ".NET 10 SDK is required. Install the .NET 10 SDK, then rerun this script."
    }

    $runtimes = dotnet --list-runtimes
    if (-not ($runtimes | Select-String -Pattern "Microsoft.NETCore.App 10\.")) {
        throw ".NET 10 runtime is required."
    }

    if (-not ($runtimes | Select-String -Pattern "Microsoft.AspNetCore.App 10\.")) {
        throw "ASP.NET Core 10 runtime is required."
    }

    Write-Ok ".NET 10 SDK/runtime prerequisites found."
}

function Enable-IisFeatureSet {
    Write-Section "IIS Windows Features"

    $features = @(
        "IIS-WebServerRole",
        "IIS-WebServer",
        "IIS-CommonHttpFeatures",
        "IIS-StaticContent",
        "IIS-DefaultDocument",
        "IIS-DirectoryBrowsing",
        "IIS-HttpErrors",
        "IIS-HealthAndDiagnostics",
        "IIS-HttpLogging",
        "IIS-Security",
        "IIS-RequestFiltering",
        "IIS-ApplicationDevelopment",
        "IIS-ISAPIExtensions",
        "IIS-ISAPIFilter",
        "IIS-NetFxExtensibility45",
        "IIS-ASPNET45",
        "IIS-ManagementConsole"
    )

    foreach ($feature in $features) {
        $current = Get-WindowsOptionalFeature -Online -FeatureName $feature
        if ($current.State -eq "Enabled") {
            Write-Ok "$feature is enabled."
            continue
        }

        Write-Warn "$feature is $($current.State). Enabling it now."
        Enable-WindowsOptionalFeature -Online -FeatureName $feature -All -NoRestart | Out-Null
        Write-Ok "$feature enabled."
    }
}

function Assert-IisPrerequisites {
    Write-Section "IIS Prerequisites"

    $appcmd = Join-Path $env:windir "System32\inetsrv\appcmd.exe"
    Assert-PathExists $appcmd "IIS appcmd"

    $module = Get-Module -ListAvailable WebAdministration | Select-Object -First 1
    if (-not $module) {
        throw "PowerShell WebAdministration module is missing. Enable IIS Management Console, then rerun this script."
    }
    Write-Ok "WebAdministration module found: $($module.Path)"

    $aspNetCoreModule = "C:\Program Files\IIS\Asp.Net Core Module\V2\aspnetcorev2.dll"
    Assert-PathExists $aspNetCoreModule "ASP.NET Core IIS Module V2"
}

function Assert-SqlPrerequisites {
    Write-Section "SQL Server Prerequisites"

    Assert-CommandAvailable "sqlcmd" "SQL Server sqlcmd"
    Invoke-External `
        -Description "Checking SQL Server connectivity on '$SqlServer'" `
        -FilePath "sqlcmd" `
        -Arguments @("-S", $SqlServer, "-E", "-C", "-Q", "SET NOCOUNT ON; SELECT @@VERSION;")

    if (Test-Path $CreateDatabaseScript) {
        Invoke-External `
            -Description "Ensuring SchoolManagementSystemDB and SchoolManagementSystemLOGDB exist" `
            -FilePath "sqlcmd" `
            -Arguments @("-S", $SqlServer, "-E", "-C", "-i", $CreateDatabaseScript)
    }
    else {
        Write-Warn "Database creation script was not found: $CreateDatabaseScript"
    }

    if (Test-Path $SchoolSchemaScript) {
        Invoke-External `
            -Description "Ensuring SchoolManagementSystemDB school schema exists" `
            -FilePath "sqlcmd" `
            -Arguments @("-S", $SqlServer, "-E", "-C", "-d", "SchoolManagementSystemDB", "-i", $SchoolSchemaScript)
    }
    else {
        Write-Warn "School schema script was not found: $SchoolSchemaScript"
    }
}

function Assert-NodePrerequisites {
    Write-Section "Node/npm Prerequisites"

    Assert-PathExists (Join-Path $NodeRoot "node.exe") "Portable Node.js"
    Assert-PathExists $NpmPath "Portable npm"

    $env:Path = "$NodeRoot;$env:Path"
    Invoke-External -Description "Checking Node.js version" -FilePath (Join-Path $NodeRoot "node.exe") -Arguments @("--version")
    Invoke-External -Description "Checking npm version" -FilePath $NpmPath -Arguments @("--version")
}

function Build-And-Publish {
    Write-Section "Build and Publish"

    $webPublish = Join-Path $PublishRoot "Web"
    $apiPublish = Join-Path $PublishRoot "Api"
    $workerPublish = Join-Path $PublishRoot "Worker"

    foreach ($path in @($webPublish, $apiPublish, $workerPublish)) {
        if (Test-Path $path) {
            Write-Info "Cleaning publish folder: $path"
            Remove-Item -LiteralPath $path -Recurse -Force
        }
        New-Item -ItemType Directory -Force -Path $path | Out-Null
    }

    Invoke-External `
        -Description "Restoring .NET solution" `
        -FilePath "dotnet" `
        -Arguments @("restore", $SolutionFile, "--disable-parallel")

    Invoke-External `
        -Description "Building .NET solution ($Configuration)" `
        -FilePath "dotnet" `
        -Arguments @("build", $SolutionFile, "-c", $Configuration, "--no-restore")

    if (-not $SkipNpmInstall) {
        Invoke-External `
            -Description "Installing frontend dependencies" `
            -FilePath $NpmPath `
            -Arguments @("install") `
            -WorkingDirectory $WebRoot
    }
    else {
        Write-Warn "Skipping npm install because -SkipNpmInstall was supplied."
    }

    Invoke-External `
        -Description "Building React frontend" `
        -FilePath $NpmPath `
        -Arguments @("run", "build") `
        -WorkingDirectory $WebRoot

    Write-Info "Copying React build output to $webPublish"
    Copy-Item -Path (Join-Path $WebRoot "dist\*") -Destination $webPublish -Recurse -Force

    Invoke-External `
        -Description "Publishing API to $apiPublish" `
        -FilePath "dotnet" `
        -Arguments @("publish", $ApiProject, "-c", $Configuration, "-o", $apiPublish, "--no-build")

    Invoke-External `
        -Description "Publishing Worker to $workerPublish" `
        -FilePath "dotnet" `
        -Arguments @("publish", $WorkerProject, "-c", $Configuration, "-o", $workerPublish, "--no-build")

    Write-Ok "Publish artifacts are ready in $PublishRoot."
}

function Copy-PublishedApp([string]$source, [string]$destination) {
    if (-not (Test-Path $source)) {
        throw "Publish source not found: $source"
    }

    New-Item -ItemType Directory -Force -Path $destination | Out-Null
    Write-Info "Mirroring $source -> $destination"
    & robocopy $source $destination /MIR /NFL /NDL /NJH /NJS /NP /R:3 /W:2
    $robocopyExitCode = $LASTEXITCODE

    if ($robocopyExitCode -gt 7) {
        throw "Robocopy failed from $source to $destination with exit code $robocopyExitCode."
    }

    Write-Ok "Mirrored $source -> $destination (robocopy exit code $robocopyExitCode)."
}

function Ensure-AppPool([string]$name) {
    Import-Module WebAdministration

    if (-not (Test-Path "IIS:\AppPools\$name")) {
        Write-Info "Creating app pool: $name"
        New-WebAppPool -Name $name | Out-Null
    }
    else {
        Write-Info "App pool already exists: $name"
    }

    Set-ItemProperty "IIS:\AppPools\$name" -Name managedRuntimeVersion -Value ""
    Set-ItemProperty "IIS:\AppPools\$name" -Name startMode -Value "AlwaysRunning"
    Set-ItemProperty "IIS:\AppPools\$name" -Name processModel.identityType -Value "ApplicationPoolIdentity"
    Write-Ok "App pool configured: $name"
}

function Stop-ConflictingSites([string]$desiredName, [int]$port) {
    Import-Module WebAdministration

    foreach ($site in Get-ChildItem "IIS:\Sites") {
        foreach ($binding in $site.Bindings.Collection) {
            $parts = $binding.bindingInformation.Split(":")
            if ($binding.protocol -eq "http" -and $parts.Length -ge 2 -and $parts[1] -eq [string]$port -and $site.Name -ne $desiredName) {
                Write-Warn "Stopping site '$($site.Name)' because it already uses port $port."
                Stop-Website -Name $site.Name -ErrorAction SilentlyContinue
            }
        }
    }
}

function Stop-IisAppIfPresent([string]$siteName, [string]$appPoolName) {
    Import-Module WebAdministration

    if (Test-Path "IIS:\Sites\$siteName") {
        $siteState = (Get-Website -Name $siteName).State
        if ($siteState -ne "Stopped") {
            Write-Info "Stopping website '$siteName' before file copy."
            Stop-Website -Name $siteName -ErrorAction SilentlyContinue
        }
        else {
            Write-Info "Website '$siteName' is already stopped."
        }
    }

    if (Test-Path "IIS:\AppPools\$appPoolName") {
        $poolState = (Get-WebAppPoolState -Name $appPoolName).Value
        if ($poolState -ne "Stopped") {
            Write-Info "Stopping app pool '$appPoolName' to release locked files."
            Stop-WebAppPool -Name $appPoolName -ErrorAction SilentlyContinue

            $deadline = (Get-Date).AddSeconds(30)
            do {
                Start-Sleep -Milliseconds 500
                $poolState = (Get-WebAppPoolState -Name $appPoolName).Value
            } while ($poolState -ne "Stopped" -and (Get-Date) -lt $deadline)

            if ($poolState -ne "Stopped") {
                Write-Warn "App pool '$appPoolName' did not report Stopped within 30 seconds. Robocopy will retry locked files briefly."
            }
            else {
                Write-Ok "App pool stopped: $appPoolName"
            }
        }
        else {
            Write-Info "App pool '$appPoolName' is already stopped."
        }
    }
}

function Ensure-Website([string]$name, [int]$port, [string]$path, [string]$appPool) {
    Import-Module WebAdministration

    Stop-ConflictingSites -desiredName $name -port $port

    if (-not (Test-Path "IIS:\Sites\$name")) {
        Write-Info "Creating website '$name' on port $port."
        New-Website -Name $name -Port $port -PhysicalPath $path -ApplicationPool $appPool | Out-Null
    }
    else {
        Write-Info "Updating website '$name' on port $port."
        Set-ItemProperty "IIS:\Sites\$name" -Name physicalPath -Value $path
        Set-ItemProperty "IIS:\Sites\$name" -Name applicationPool -Value $appPool
        $binding = "http/*:${port}:"
        & "$env:windir\System32\inetsrv\appcmd.exe" set site /site.name:$name /bindings:$binding | Out-Null
    }

    Start-Website -Name $name
    Write-Ok "Website started: $name -> http://localhost:$port"
}

function Grant-SqlAccess([string]$appPoolName) {
    $login = "IIS APPPOOL\$appPoolName"
    Write-Info "Granting SQL access to $login"

    $query = @"
IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = N'$login')
BEGIN
    CREATE LOGIN [$login] FROM WINDOWS;
END

USE [SchoolManagementSystemDB];
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'$login')
BEGIN
    CREATE USER [$login] FOR LOGIN [$login];
END
IF NOT EXISTS (
    SELECT 1
    FROM sys.database_role_members rm
    INNER JOIN sys.database_principals role_principal ON rm.role_principal_id = role_principal.principal_id
    INNER JOIN sys.database_principals member_principal ON rm.member_principal_id = member_principal.principal_id
    WHERE role_principal.name = N'db_owner' AND member_principal.name = N'$login'
)
BEGIN
    ALTER ROLE [db_owner] ADD MEMBER [$login];
END

USE [SchoolManagementSystemLOGDB];
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'$login')
BEGIN
    CREATE USER [$login] FOR LOGIN [$login];
END
IF NOT EXISTS (
    SELECT 1
    FROM sys.database_role_members rm
    INNER JOIN sys.database_principals role_principal ON rm.role_principal_id = role_principal.principal_id
    INNER JOIN sys.database_principals member_principal ON rm.member_principal_id = member_principal.principal_id
    WHERE role_principal.name = N'db_owner' AND member_principal.name = N'$login'
)
BEGIN
    ALTER ROLE [db_owner] ADD MEMBER [$login];
END
"@

    Invoke-External `
        -Description "Applying SQL grants for $login" `
        -FilePath "sqlcmd" `
        -Arguments @("-S", $SqlServer, "-E", "-C", "-Q", $query)
}

function Configure-Iis {
    Write-Section "IIS Configuration"

    $webPool = "SchoolManagementSystem.Web"
    $apiPool = "SchoolManagementSystem.Api"
    $workerPool = "SchoolManagementSystem.Worker"

    $apps = @(
        @{ Name = "SchoolManagementSystem.Web"; Port = 80; Pool = $webPool; Source = (Join-Path $PublishRoot "Web"); Target = (Join-Path $TargetRoot "Web") },
        @{ Name = "SchoolManagementSystem.Api"; Port = 81; Pool = $apiPool; Source = (Join-Path $PublishRoot "Api"); Target = (Join-Path $TargetRoot "Api") },
        @{ Name = "SchoolManagementSystem.Worker"; Port = 82; Pool = $workerPool; Source = (Join-Path $PublishRoot "Worker"); Target = (Join-Path $TargetRoot "Worker") }
    )

    foreach ($app in $apps) {
        Ensure-AppPool -name $app.Pool
    }

    foreach ($app in $apps) {
        Stop-IisAppIfPresent -siteName $app.Name -appPoolName $app.Pool
    }

    foreach ($app in $apps) {
        Copy-PublishedApp -source $app.Source -destination $app.Target
        Write-Info "Granting read/execute ACL to IIS AppPool\$($app.Pool)"
        icacls $app.Target /grant "IIS AppPool\$($app.Pool):(OI)(CI)(RX)" /T /C | Out-Null
        Write-Ok "ACL granted to IIS AppPool\$($app.Pool)"
    }

    Grant-SqlAccess -appPoolName $apiPool
    Grant-SqlAccess -appPoolName $workerPool

    foreach ($app in $apps) {
        Ensure-Website -name $app.Name -port $app.Port -path $app.Target -appPool $app.Pool
    }

    Write-Info "Restarting IIS."
    iisreset /noforce | Out-Null
}

function Test-DeployedEndpoints {
    Write-Section "Deployment Verification"

    $checks = @(
        @{ Name = "Web"; Url = "http://localhost/" },
        @{ Name = "API"; Url = "http://localhost:81/health" },
        @{ Name = "Worker"; Url = "http://localhost:82/health" }
    )

    foreach ($check in $checks) {
        try {
            Invoke-WebRequest -Uri $check.Url -UseBasicParsing -TimeoutSec 20 | Out-Null
            Write-Ok "$($check.Name) responded at $($check.Url)"
        }
        catch {
            Write-Warn "$($check.Name) did not respond yet at $($check.Url): $($_.Exception.Message)"
        }
    }
}

Write-Section "SchoolManagementSystem IIS Deployment"
Write-Info "Solution root: $SolutionRoot"
Write-Info "Publish root:  $PublishRoot"
Write-Info "Target root:   $TargetRoot"
Write-Info "SQL Server:    $SqlServer"
Write-Info "Configuration: $Configuration"

Assert-Administrator
Assert-PathExists $SolutionFile "Solution"
Assert-PathExists $ApiProject "API project"
Assert-PathExists $WorkerProject "Worker project"
Assert-PathExists $WebRoot "Web project"
Assert-CommandAvailable "dotnet" ".NET CLI"
Test-DotNetPrerequisites
Assert-NodePrerequisites
Enable-IisFeatureSet
Assert-IisPrerequisites
Assert-SqlPrerequisites
Build-And-Publish
Configure-Iis
Test-DeployedEndpoints

Write-Section "Complete"
Write-Host "Web:    http://localhost/"
Write-Host "API:    http://localhost:81/health"
Write-Host "Worker: http://localhost:82/health"
