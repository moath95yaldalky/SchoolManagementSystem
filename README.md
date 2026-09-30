# SchoolManagementSystem

.NET 10 clean-architecture starter for a school operations platform with:

- React/Tailux frontend in `src/SchoolManagementSystem.Web`
- API, Application, Domain, Infrastructure, and Worker projects
- RBAC with ASP.NET Core Identity roles
- Separate EF Core write/read DbContexts for `SchoolManagementSystemDB`
- Separate log/telemetry DbContext and Serilog PostgreSQL sink for `SchoolManagementSystemLOGDB`
- OpenTelemetry tracing and metrics with console and optional OTLP exporters

## Local PostgreSQL

The backend now uses PostgreSQL. If Docker Desktop is running, start or reuse a PostgreSQL container:

```powershell
docker run --name postgres-local -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres
```

The API and worker create the starter schema and seed data on startup when the databases exist. The transfer tool can copy the existing SQL Server data into PostgreSQL:

```powershell
dotnet run --project .\tools\SchoolManagementSystem.PostgresTransfer\SchoolManagementSystem.PostgresTransfer.csproj -- --recreate-target
```

Default local admin:

```text
admin@school.local
Admin#2026!
```

## Run

```powershell
dotnet run --project .\src\SchoolManagementSystem.Api\SchoolManagementSystem.Api.csproj --launch-profile https
dotnet run --project .\src\SchoolManagementSystem.Worker\SchoolManagementSystem.Worker.csproj
```

Frontend:

```powershell
cd .\src\SchoolManagementSystem.Web
npm install
npm run dev
```

If `npm` is not installed globally on Windows, use the portable Node/npm bundled under `.tools`:

```powershell
. .\scripts\use-portable-node.ps1
cd .\src\SchoolManagementSystem.Web
npm install
npm run dev
```

Or start both the API and web app together:

```powershell
.\scripts\start-dev.cmd
```

The `.cmd` wrappers work even when PowerShell script execution is disabled.

## Docker

Build and run the API and React frontend as containers:

```powershell
docker compose up --build -d
```

Default Docker endpoints:

```text
http://localhost:8080          -> React frontend container
http://localhost:8081/health   -> API container
http://localhost:8084          -> Keycloak container
```

The API container connects to the existing `postgres-local` container through `host.docker.internal:5432`.

Keycloak runs as `school-management-system-keycloak` and imports the realm from `docker/keycloak/SchoolManagementSystem-realm.json`.

Development Keycloak settings:

```text
Admin console: http://localhost:8084
Admin user:    admin
Admin pass:    admin
Realm:         SchoolManagementSystem
Web client:    school-web
API client:    school-api
```

Seeded realm users:

```text
admin@school.local       Admin#2026!      Administrator, Super Admin
teacher@school.local     Teacher#2026!    Teacher
sara@school.local        Student#2026!    Student
yousef@school.local      Student#2026!    Student
accountant@school.local  Accountant#2026! Accountant
librarian@school.local   Librarian#2026!  Librarian
transport@school.local   Transport#2026!  Transport Incharge
```

To test Swagger/API with a Keycloak token:

```powershell
$tokenResponse = Invoke-RestMethod -Method Post -Uri "http://localhost:8084/realms/SchoolManagementSystem/protocol/openid-connect/token" -ContentType "application/x-www-form-urlencoded" -Body @{
  grant_type = "password"
  client_id = "school-web"
  username = "admin@school.local"
  password = "Admin#2026!"
  scope = "openid profile email"
}
$token = $tokenResponse.access_token
Invoke-RestMethod -Uri "http://localhost:8081/api/auth/me" -Headers @{ Authorization = "Bearer $token" }
```

In Swagger, click **Authorize** and enter:

```text
Bearer <access_token>
```

If IIS is stopped and ports 80/81 are free, run with IIS-style ports:

```powershell
$env:WEB_HTTP_PORT="80"
$env:API_HTTP_PORT="81"
$env:API_PUBLIC_URL="http://localhost:81"
docker compose up --build -d
```

## IIS Deployment

Publish artifacts are generated under:

```text
artifacts\iis\Web
artifacts\iis\Api
artifacts\iis\Worker
```

The IIS deployment script builds, publishes, and configures:

```text
http://localhost/          -> SchoolManagementSystem.Web on port 80
http://localhost:81/health -> SchoolManagementSystem.Api on port 81
http://localhost:82/health -> SchoolManagementSystem.Worker on port 82
```

Run from an elevated Administrator terminal:

```powershell
cd D:\Projects\project_code\SchoolManagementSystem
.\scripts\deploy-iis.cmd
```

The script is intentionally verbose. It checks Administrator elevation, .NET 10 SDK/runtime, portable Node/npm, IIS Windows features, IIS `appcmd`, the WebAdministration module, ASP.NET Core IIS Module V2, `sqlcmd`, SQL Server connectivity, and the two required databases. It then restores/builds the .NET solution, runs `npm install`, builds React, publishes the API and Worker, copies the artifacts into `C:\inetpub\SchoolManagementSystem`, creates app pools/sites, stops conflicting sites on ports 80/81/82, grants SQL Server access to the API and Worker app-pool identities, restarts IIS, and checks the deployed endpoints.

Use `-SkipNpmInstall` only when dependencies are already installed:

```powershell
.\scripts\deploy-iis.cmd -SkipNpmInstall
```
