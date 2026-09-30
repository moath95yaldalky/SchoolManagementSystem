param(
    [string]$BaseUrl = "http://localhost:8084",
    [string]$Realm = "SchoolManagementSystem",
    [string]$AdminRealm = "master",
    [string]$AdminUsername = "admin",
    [string]$AdminPassword = "admin",
    [string]$ApiClientId = "school-api",
    [switch]$UpdateRealmImport
)

$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$PermissionsPath = Join-Path $ProjectRoot "src\SchoolManagementSystem.Domain\Constants\SchoolPermissions.cs"
$RolesPath = Join-Path $ProjectRoot "src\SchoolManagementSystem.Domain\Constants\SchoolRoles.cs"
$RolePermissionsPath = Join-Path $ProjectRoot "src\SchoolManagementSystem.Domain\Constants\SchoolRolePermissions.cs"
$RealmImportPath = Join-Path $ProjectRoot "docker\keycloak\SchoolManagementSystem-realm.json"
$ApiClientAuthorizationRoleNames = @("Read-only")

function Write-Step {
    param([string]$Message)
    Write-Host "== $Message ==" -ForegroundColor Cyan
}

function ConvertTo-Hashtable {
    param([object]$Object)

    if ($null -eq $Object) {
        return $null
    }

    if ($Object -is [System.Collections.IDictionary]) {
        $hash = @{}
        foreach ($key in $Object.Keys) {
            $hash[$key] = ConvertTo-Hashtable $Object[$key]
        }

        return $hash
    }

    if ($Object -is [System.Collections.IEnumerable] -and $Object -isnot [string]) {
        $items = @()
        foreach ($item in $Object) {
            $items += ConvertTo-Hashtable $item
        }

        return $items
    }

    if ($Object.PSObject.Properties.Count -gt 0) {
        $hash = @{}
        foreach ($property in $Object.PSObject.Properties) {
            $hash[$property.Name] = ConvertTo-Hashtable $property.Value
        }

        return $hash
    }

    return $Object
}

function Get-Json {
    param([string]$Path)

    $response = Invoke-WebRequest -UseBasicParsing -Method Get -Uri "$BaseUrl$Path" -Headers $script:Headers
    $content = $response.Content
    if ([string]::IsNullOrWhiteSpace($content)) {
        return $null
    }

    $json = ConvertFrom-Json -InputObject $content
    if ($json -is [System.Array]) {
        foreach ($item in $json) {
            Write-Output $item
        }

        return
    }

    Write-Output $json
}

function Invoke-Keycloak {
    param(
        [string]$Method,
        [string]$Path,
        [object]$Body = $null,
        [switch]$IgnoreConflict
    )

    $parameters = @{
        Method = $Method
        Uri = "$BaseUrl$Path"
        Headers = $script:Headers
    }

    if ($null -ne $Body) {
        $parameters["ContentType"] = "application/json"
        $parameters["Body"] = if ($Body -is [string]) {
            $Body
        }
        else {
            $Body | ConvertTo-Json -Depth 100 -Compress
        }
    }

    try {
        Invoke-WebRequest -UseBasicParsing @parameters | Out-Null
    }
    catch {
        $statusCode = $null
        if ($_.Exception.Response) {
            $statusCode = [int]$_.Exception.Response.StatusCode
        }

        if ($IgnoreConflict -and $statusCode -eq 409) {
            return
        }

        throw
    }
}

function Get-PermissionCatalog {
    $permissionSource = Get-Content $PermissionsPath -Raw
    $constantMap = @{}

    [regex]::Matches($permissionSource, 'public const string\s+(\w+)\s*=\s*"([^"]+)";') | ForEach-Object {
        $constantMap[$_.Groups[1].Value] = $_.Groups[2].Value
    }

    $catalog = @()
    [regex]::Matches($permissionSource, 'new\((\w+),\s*"([^"]+)",\s*"([^"]+)"\)') | ForEach-Object {
        $symbol = $_.Groups[1].Value
        if (-not $constantMap.ContainsKey($symbol)) {
            throw "Permission symbol '$symbol' was not found in $PermissionsPath."
        }

        $catalog += [pscustomobject]@{
            Key = $constantMap[$symbol]
            Name = $_.Groups[2].Value
            Description = $_.Groups[3].Value
        }
    }

    return $catalog
}

function Get-SchoolRoleNames {
    $roleSource = Get-Content $RolesPath -Raw
    $roleMap = @{}

    [regex]::Matches($roleSource, 'public const string\s+(\w+)\s*=\s*"([^"]+)";') | ForEach-Object {
        $roleMap[$_.Groups[1].Value] = $_.Groups[2].Value
    }

    return $roleMap
}

function Get-SchoolRolePermissions {
    param(
        [hashtable]$RoleMap,
        [array]$Permissions
    )

    $rolePermissionSource = Get-Content $RolePermissionsPath -Raw
    $permissionSource = Get-Content $PermissionsPath -Raw
    $permissionConstantMap = @{}
    $allPermissionKeys = @($Permissions | ForEach-Object { $_.Key })

    [regex]::Matches($permissionSource, 'public const string\s+(\w+)\s*=\s*"([^"]+)";') | ForEach-Object {
        $permissionConstantMap[$_.Groups[1].Value] = $_.Groups[2].Value
    }

    $map = @{}
    [regex]::Matches(
        $rolePermissionSource,
        '\[SchoolRoles\.(\w+)\]\s*=\s*(SchoolPermissions\.All|\[(.*?)\])',
        [System.Text.RegularExpressions.RegexOptions]::Singleline
    ) | ForEach-Object {
        $roleSymbol = $_.Groups[1].Value
        if (-not $RoleMap.ContainsKey($roleSymbol)) {
            throw "Role symbol '$roleSymbol' was not found in $RolesPath."
        }

        $roleName = $RoleMap[$roleSymbol]
        if ($_.Groups[2].Value -eq "SchoolPermissions.All") {
            $map[$roleName] = $allPermissionKeys
            return
        }

        $permissionKeys = @()
        [regex]::Matches($_.Groups[3].Value, 'SchoolPermissions\.(\w+)') | ForEach-Object {
            $permissionSymbol = $_.Groups[1].Value
            if (-not $permissionConstantMap.ContainsKey($permissionSymbol)) {
                throw "Permission symbol '$permissionSymbol' was not found in $PermissionsPath."
            }

            $permissionKeys += $permissionConstantMap[$permissionSymbol]
        }

        $map[$roleName] = $permissionKeys
    }

    return $map
}

function Update-RealmImport {
    param(
        [array]$Permissions,
        [hashtable]$RolePermissions
    )

    if (-not (Test-Path $RealmImportPath)) {
        Write-Warning "Realm import file was not found: $RealmImportPath"
        return
    }

    $realmDocument = Get-Content $RealmImportPath -Raw | ConvertFrom-Json
    if (-not $realmDocument.roles.PSObject.Properties["client"]) {
        $realmDocument.roles | Add-Member -MemberType NoteProperty -Name "client" -Value ([pscustomobject]@{})
    }

    $clientRoles = @($Permissions | ForEach-Object {
        [ordered]@{
            name = $_.Key
            description = "$($_.Name): $($_.Description)"
        }
    })

    foreach ($clientRoleName in $ApiClientAuthorizationRoleNames) {
        if (-not $RolePermissions.ContainsKey($clientRoleName)) {
            continue
        }

        $clientRoles += [ordered]@{
            name = $clientRoleName
            description = "Application authorization role for $clientRoleName access."
            composite = $true
            composites = @{
                client = @{
                    $ApiClientId = @($RolePermissions[$clientRoleName])
                }
            }
        }
    }

    if ($realmDocument.roles.client.PSObject.Properties[$ApiClientId]) {
        $realmDocument.roles.client.PSObject.Properties.Remove($ApiClientId)
    }

    $realmDocument.roles.client | Add-Member -MemberType NoteProperty -Name $ApiClientId -Value $clientRoles

    $existingRealmRoleNames = @($realmDocument.roles.realm | ForEach-Object { $_.name })
    foreach ($roleName in ($RolePermissions.Keys | Sort-Object)) {
        if ($existingRealmRoleNames -contains $roleName) {
            continue
        }

        $realmDocument.roles.realm += [ordered]@{
            name = $roleName
            description = "Application role for $roleName access."
        }
    }

    foreach ($realmRole in $realmDocument.roles.realm) {
        if (-not $RolePermissions.ContainsKey($realmRole.name)) {
            continue
        }

        $composites = [pscustomobject]@{ client = [pscustomobject]@{} }
        $composites.client | Add-Member -MemberType NoteProperty -Name $ApiClientId -Value @($RolePermissions[$realmRole.name])

        $realmRole | Add-Member -Force -MemberType NoteProperty -Name "composite" -Value $true
        $realmRole | Add-Member -Force -MemberType NoteProperty -Name "composites" -Value $composites
    }

    $realmDocument | ConvertTo-Json -Depth 100 | Set-Content -Path $RealmImportPath -Encoding UTF8
    Write-Host "OK Updated realm import: $RealmImportPath" -ForegroundColor Green
}

Write-Step "Reading application RBAC catalog"
$permissions = @(Get-PermissionCatalog)
$roleNames = Get-SchoolRoleNames
$rolePermissions = Get-SchoolRolePermissions -RoleMap $roleNames -Permissions $permissions
Write-Host "Found $($permissions.Count) permissions and $($rolePermissions.Count) role mappings."

Write-Step "Authenticating to Keycloak"
$tokenResponse = Invoke-RestMethod -Method Post -Uri "$BaseUrl/realms/$AdminRealm/protocol/openid-connect/token" -ContentType "application/x-www-form-urlencoded" -Body @{
    username = $AdminUsername
    password = $AdminPassword
    grant_type = "password"
    client_id = "admin-cli"
}

$script:Headers = @{ Authorization = "Bearer $($tokenResponse.access_token)" }

Write-Step "Locating API client"
$clients = @(Get-Json "/admin/realms/$Realm/clients?clientId=$ApiClientId")
$apiClient = $clients | Where-Object { $_.clientId -eq $ApiClientId } | Select-Object -First 1
if ($null -eq $apiClient) {
    throw "Client '$ApiClientId' was not found in realm '$Realm'."
}

Write-Step "Creating missing client permission roles"
$createdClientRoles = 0
foreach ($permission in $permissions) {
    $body = @{
        name = $permission.Key
        description = "$($permission.Name): $($permission.Description)"
        clientRole = $true
    }

    Invoke-Keycloak -Method Post -Path "/admin/realms/$Realm/clients/$($apiClient.id)/roles" -Body $body -IgnoreConflict
    $createdClientRoles++
}

Write-Host "OK Ensured $createdClientRoles permissions exist under client '$ApiClientId'." -ForegroundColor Green

Write-Step "Creating missing API client authorization roles"
foreach ($clientRoleName in $ApiClientAuthorizationRoleNames) {
    if (-not $rolePermissions.ContainsKey($clientRoleName)) {
        continue
    }

    $body = @{
        name = $clientRoleName
        description = "Application authorization role for $clientRoleName access."
        clientRole = $true
    }

    Invoke-Keycloak -Method Post -Path "/admin/realms/$Realm/clients/$($apiClient.id)/roles" -Body $body -IgnoreConflict
    Write-Host "OK Ensured client role '$clientRoleName'."
}

Write-Step "Mapping client permission roles to realm roles"
$realmRoles = @(Get-Json "/admin/realms/$Realm/roles")
$clientRoles = @(Get-Json "/admin/realms/$Realm/clients/$($apiClient.id)/roles")
$clientRoleByName = @{}
foreach ($clientRole in $clientRoles) {
    $clientRoleByName[$clientRole.name] = $clientRole
}

$mappedRoleCount = 0
foreach ($roleName in $rolePermissions.Keys) {
    $realmRole = $realmRoles | Where-Object { $_.name -eq $roleName } | Select-Object -First 1
    if ($null -eq $realmRole) {
        Invoke-Keycloak -Method Post -Path "/admin/realms/$Realm/roles" -Body @{ name = $roleName } -IgnoreConflict
        $realmRoles = @(Get-Json "/admin/realms/$Realm/roles")
        $realmRole = $realmRoles | Where-Object { $_.name -eq $roleName } | Select-Object -First 1
    }

    $compositeClientRoles = @()
    foreach ($permissionKey in $rolePermissions[$roleName]) {
        if (-not $clientRoleByName.ContainsKey($permissionKey)) {
            throw "Client role '$permissionKey' was not found after creation."
        }

        $compositeClientRoles += $clientRoleByName[$permissionKey]
    }

    Invoke-Keycloak -Method Post -Path "/admin/realms/$Realm/roles-by-id/$($realmRole.id)/composites" -Body $compositeClientRoles
    Write-Host "OK $roleName -> $($compositeClientRoles.Count) permissions"
    $mappedRoleCount++
}

Write-Host "OK Mapped $mappedRoleCount realm roles to '$ApiClientId' permission roles." -ForegroundColor Green

Write-Step "Mapping API client authorization roles"
$clientRoles = @(Get-Json "/admin/realms/$Realm/clients/$($apiClient.id)/roles")
$clientRoleByName = @{}
foreach ($clientRole in $clientRoles) {
    $clientRoleByName[$clientRole.name] = $clientRole
}

foreach ($clientRoleName in $ApiClientAuthorizationRoleNames) {
    if (-not $rolePermissions.ContainsKey($clientRoleName) -or -not $clientRoleByName.ContainsKey($clientRoleName)) {
        continue
    }

    $compositeClientRoles = @()
    foreach ($permissionKey in $rolePermissions[$clientRoleName]) {
        if (-not $clientRoleByName.ContainsKey($permissionKey)) {
            throw "Client role '$permissionKey' was not found after creation."
        }

        $compositeClientRoles += $clientRoleByName[$permissionKey]
    }

    $currentComposites = @(Get-Json "/admin/realms/$Realm/roles-by-id/$($clientRoleByName[$clientRoleName].id)/composites/clients/$($apiClient.id)")
    $allowedCompositeNames = @($rolePermissions[$clientRoleName])
    $extraComposites = @($currentComposites | Where-Object { $allowedCompositeNames -notcontains $_.name })
    if ($extraComposites.Count -gt 0) {
        $extraCompositeJson = ConvertTo-Json -InputObject @($extraComposites) -Depth 100 -Compress
        Invoke-Keycloak -Method Delete -Path "/admin/realms/$Realm/roles-by-id/$($clientRoleByName[$clientRoleName].id)/composites" -Body $extraCompositeJson
        Write-Host "OK removed $($extraComposites.Count) extra composites from client role $clientRoleName"
    }

    Invoke-Keycloak -Method Post -Path "/admin/realms/$Realm/roles-by-id/$($clientRoleByName[$clientRoleName].id)/composites" -Body $compositeClientRoles
    Write-Host "OK client role $clientRoleName -> $($compositeClientRoles.Count) permissions"
}

if ($UpdateRealmImport) {
    Write-Step "Updating realm import JSON"
    Update-RealmImport -Permissions $permissions -RolePermissions $rolePermissions
}

Write-Step "Verifying Keycloak client roles"
$verifiedRoles = @(Get-Json "/admin/realms/$Realm/clients/$($apiClient.id)/roles")
Write-Host "Keycloak now has $($verifiedRoles.Count) client roles under '$ApiClientId'." -ForegroundColor Green
