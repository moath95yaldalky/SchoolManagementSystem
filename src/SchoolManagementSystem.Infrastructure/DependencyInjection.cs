using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Domain.Constants;
using SchoolManagementSystem.Infrastructure.Authentication;
using SchoolManagementSystem.Infrastructure.Authorization;
using SchoolManagementSystem.Infrastructure.Caching;
using SchoolManagementSystem.Infrastructure.Identity;
using SchoolManagementSystem.Infrastructure.Observability;
using SchoolManagementSystem.Infrastructure.Persistence;
using SchoolManagementSystem.Infrastructure.Services;

namespace SchoolManagementSystem.Infrastructure;

public static class DependencyInjection
{
    private const string SmartBearerScheme = "SchoolSmartBearer";
    private const string LocalBearerScheme = "SchoolLocalBearer";
    private const string KeycloakBearerScheme = "SchoolKeycloakBearer";

    private static readonly string[] EducationReadPermissions =
    [
        SchoolPermissions.OperationsRead,
        SchoolPermissions.AdmissionsRead,
        SchoolPermissions.StudentsRead,
        SchoolPermissions.AcademicRead,
        SchoolPermissions.AttendanceRead,
        SchoolPermissions.ExaminationsRead,
        SchoolPermissions.FeesRead,
        SchoolPermissions.StaffRead,
        SchoolPermissions.LibraryRead,
        SchoolPermissions.AssetsRead,
        SchoolPermissions.AssignmentsRead,
        SchoolPermissions.ProcurementRead,
        SchoolPermissions.TransportRead,
        SchoolPermissions.CommunicationsRead,
        SchoolPermissions.NoticesRead,
        SchoolPermissions.ReportsRead,
        SchoolPermissions.WorkflowsRead,
        SchoolPermissions.StudentPortalRead
    ];

    public static IServiceCollection AddSchoolInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration,
        string serviceName)
    {
        var writeConnection = GetRequiredConnectionString(configuration, "SchoolWriteConnection");
        var readConnection = GetRequiredConnectionString(configuration, "SchoolReadConnection");
        var logConnection = GetRequiredConnectionString(configuration, "SchoolLogConnection");

        services.AddDbContext<SchoolWriteDbContext>(options =>
            options.UseNpgsql(writeConnection, postgres => postgres.EnableRetryOnFailure()));

        services.AddDbContext<SchoolReadDbContext>(options =>
        {
            options.UseNpgsql(readConnection, postgres => postgres.EnableRetryOnFailure());
            options.UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking);
        });

        services.AddDbContext<SchoolLogDbContext>(options =>
            options.UseNpgsql(logConnection, postgres => postgres.EnableRetryOnFailure()));

        services
            .AddIdentityCore<ApplicationUser>(options =>
            {
                options.User.RequireUniqueEmail = true;
                options.Password.RequiredLength = 10;
                options.Password.RequireDigit = true;
                options.Password.RequireLowercase = true;
                options.Password.RequireUppercase = true;
                options.Password.RequireNonAlphanumeric = true;
            })
            .AddRoles<ApplicationRole>()
            .AddEntityFrameworkStores<SchoolWriteDbContext>();

        services.Configure<JwtSettings>(configuration.GetSection(JwtSettings.SectionName));
        var jwtSettings = configuration.GetSection(JwtSettings.SectionName).Get<JwtSettings>() ?? new JwtSettings();
        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.SigningKey));
        services.Configure<KeycloakSettings>(configuration.GetSection(KeycloakSettings.SectionName));
        var keycloakSettings = configuration.GetSection(KeycloakSettings.SectionName).Get<KeycloakSettings>()
            ?? new KeycloakSettings();

        services
            .AddAuthentication(options =>
            {
                options.DefaultScheme = SmartBearerScheme;
                options.DefaultChallengeScheme = SmartBearerScheme;
            })
            .AddPolicyScheme(SmartBearerScheme, "Local or Keycloak bearer token", options =>
            {
                options.ForwardDefaultSelector = context =>
                {
                    var token = GetRequestToken(context.Request);
                    var issuer = TryReadIssuer(token);

                    return keycloakSettings.Enabled && IsKeycloakIssuer(issuer, keycloakSettings)
                        ? KeycloakBearerScheme
                        : LocalBearerScheme;
                };
            })
            .AddJwtBearer(LocalBearerScheme, options =>
            {
                options.Events = CreateBearerEvents();

                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateIssuerSigningKey = true,
                    ValidateLifetime = true,
                    ValidIssuer = jwtSettings.Issuer,
                    ValidAudience = jwtSettings.Audience,
                    IssuerSigningKey = signingKey,
                    ClockSkew = TimeSpan.FromMinutes(1),
                    NameClaimType = System.Security.Claims.ClaimTypes.NameIdentifier,
                    RoleClaimType = System.Security.Claims.ClaimTypes.Role
                };
            })
            .AddJwtBearer(KeycloakBearerScheme, options =>
            {
                options.RequireHttpsMetadata = false;
                options.Authority = keycloakSettings.Authority;
                if (!string.IsNullOrWhiteSpace(keycloakSettings.MetadataAddress))
                {
                    options.MetadataAddress = keycloakSettings.MetadataAddress;
                }

                options.Events = CreateBearerEvents(context =>
                {
                    var token = GetRequestToken(context.HttpContext.Request);
                    AddKeycloakAuthorizationClaims(context.Principal, token);
                    return Task.CompletedTask;
                });

                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = string.IsNullOrWhiteSpace(keycloakSettings.ValidIssuer)
                        ? keycloakSettings.Authority.TrimEnd('/')
                        : keycloakSettings.ValidIssuer.TrimEnd('/'),
                    ValidateAudience = keycloakSettings.ValidateAudience,
                    ValidAudience = keycloakSettings.Audience,
                    ValidateIssuerSigningKey = true,
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.FromMinutes(1),
                    NameClaimType = System.Security.Claims.ClaimTypes.NameIdentifier,
                    RoleClaimType = System.Security.Claims.ClaimTypes.Role
                };
            });

        services.AddAuthorizationBuilder()
            .AddPolicy(RbacPolicies.EducationReaders, policy =>
                policy.RequireAssertion(context => HasAnyPermission(context.User, EducationReadPermissions)))
            .AddPermissionPolicy(RbacPolicies.OperationsReaders, SchoolPermissions.OperationsRead)
            .AddPermissionPolicy(RbacPolicies.AdmissionReaders, SchoolPermissions.AdmissionsRead)
            .AddPermissionPolicy(RbacPolicies.AdmissionWriters, SchoolPermissions.AdmissionsWrite)
            .AddPolicy(RbacPolicies.StudentReaders, policy =>
                policy.RequireAssertion(context => HasPermission(context.User, SchoolPermissions.StudentsRead)))
            .AddPolicy(RbacPolicies.StudentWriters, policy =>
                policy.RequireAssertion(context => HasPermission(context.User, SchoolPermissions.StudentsWrite)))
            .AddPermissionPolicy(RbacPolicies.AcademicReaders, SchoolPermissions.AcademicRead)
            .AddPermissionPolicy(RbacPolicies.AcademicWriters, SchoolPermissions.AcademicWrite)
            .AddPermissionPolicy(RbacPolicies.AttendanceReaders, SchoolPermissions.AttendanceRead)
            .AddPermissionPolicy(RbacPolicies.AttendanceWriters, SchoolPermissions.AttendanceWrite)
            .AddPermissionPolicy(RbacPolicies.ExaminationReaders, SchoolPermissions.ExaminationsRead)
            .AddPermissionPolicy(RbacPolicies.ExaminationWriters, SchoolPermissions.ExaminationsWrite)
            .AddPermissionPolicy(RbacPolicies.FeeReaders, SchoolPermissions.FeesRead)
            .AddPermissionPolicy(RbacPolicies.FeeWriters, SchoolPermissions.FeesWrite)
            .AddPermissionPolicy(RbacPolicies.StaffReaders, SchoolPermissions.StaffRead)
            .AddPermissionPolicy(RbacPolicies.StaffWriters, SchoolPermissions.StaffWrite)
            .AddPermissionPolicy(RbacPolicies.LibraryReaders, SchoolPermissions.LibraryRead)
            .AddPermissionPolicy(RbacPolicies.LibraryWriters, SchoolPermissions.LibraryWrite)
            .AddPermissionPolicy(RbacPolicies.AssetReaders, SchoolPermissions.AssetsRead)
            .AddPermissionPolicy(RbacPolicies.AssetWriters, SchoolPermissions.AssetsWrite)
            .AddPermissionPolicy(RbacPolicies.AssignmentReaders, SchoolPermissions.AssignmentsRead)
            .AddPermissionPolicy(RbacPolicies.AssignmentWriters, SchoolPermissions.AssignmentsWrite)
            .AddPermissionPolicy(RbacPolicies.ProcurementReaders, SchoolPermissions.ProcurementRead)
            .AddPermissionPolicy(RbacPolicies.ProcurementWriters, SchoolPermissions.ProcurementWrite)
            .AddPermissionPolicy(RbacPolicies.TransportReaders, SchoolPermissions.TransportRead)
            .AddPermissionPolicy(RbacPolicies.TransportWriters, SchoolPermissions.TransportWrite)
            .AddPermissionPolicy(RbacPolicies.CommunicationReaders, SchoolPermissions.CommunicationsRead)
            .AddPermissionPolicy(RbacPolicies.CommunicationWriters, SchoolPermissions.CommunicationsWrite)
            .AddPermissionPolicy(RbacPolicies.NoticeReaders, SchoolPermissions.NoticesRead)
            .AddPermissionPolicy(RbacPolicies.NoticeWriters, SchoolPermissions.NoticesWrite)
            .AddPermissionPolicy(RbacPolicies.WorkflowReaders, SchoolPermissions.WorkflowsRead)
            .AddPermissionPolicy(RbacPolicies.WorkflowWriters, SchoolPermissions.WorkflowsWrite)
            .AddPermissionPolicy(RbacPolicies.WorkflowApprovers, SchoolPermissions.WorkflowsApprove)
            .AddPermissionPolicy(RbacPolicies.WorkflowAssigners, SchoolPermissions.WorkflowsAssign)
            .AddPermissionPolicy(RbacPolicies.ReportReaders, SchoolPermissions.ReportsRead)
            .AddPermissionPolicy(RbacPolicies.StudentPortalReaders, SchoolPermissions.StudentPortalRead)
            .AddPermissionPolicy(RbacPolicies.StudentChatReaders, SchoolPermissions.StudentChatRead)
            .AddPermissionPolicy(RbacPolicies.StudentChatWriters, SchoolPermissions.StudentChatWrite)
            .AddPermissionPolicy(RbacPolicies.SettingsReaders, SchoolPermissions.SettingsRead)
            .AddPermissionPolicy(RbacPolicies.SettingsWriters, SchoolPermissions.SettingsWrite)
            .AddPermissionPolicy(RbacPolicies.SystemAdministrators, SchoolPermissions.SystemAdmin)
            .AddPermissionPolicy(RbacPolicies.TelemetryReaders, SchoolPermissions.TelemetryRead)
            .AddPermissionPolicy(RbacPolicies.UserReaders, SchoolPermissions.UsersRead)
            .AddPermissionPolicy(RbacPolicies.UserWriters, SchoolPermissions.UsersWrite)
            .AddPermissionPolicy(RbacPolicies.RoleReaders, SchoolPermissions.RolesRead)
            .AddPermissionPolicy(RbacPolicies.RoleWriters, SchoolPermissions.RolesWrite)
            .AddPermissionPolicy(RbacPolicies.PermissionAssigners, SchoolPermissions.PermissionsAssign);

        services.Configure<SchoolCacheOptions>(configuration.GetSection(SchoolCacheOptions.SectionName));
        services.AddSingleton<ISchoolCache, DistributedSchoolCache>();

        services.AddScoped<IIdentityService, IdentityService>();
        services.AddScoped<EducationService>();
        services.AddScoped<IEducationService, CachedEducationService>();
        services.AddScoped<StudentCommandService>();
        services.AddScoped<IStudentCommandService, CachedStudentCommandService>();
        services.AddScoped<StudentQueryService>();
        services.AddScoped<IStudentQueryService, CachedStudentQueryService>();
        services.AddScoped<StudentChatService>();
        services.AddScoped<IStudentChatService, CachedStudentChatService>();
        services.AddScoped<ITelemetryEventService, TelemetryEventService>();
        services.AddScoped<UserAdministrationService>();
        services.AddScoped<IUserAdministrationService, CachedUserAdministrationService>();

        services.AddSchoolOpenTelemetry(configuration, serviceName);

        return services;
    }

    private static string GetRequiredConnectionString(IConfiguration configuration, string name)
    {
        return configuration.GetConnectionString(name)
            ?? throw new InvalidOperationException($"Connection string '{name}' is required.");
    }

    private static bool HasPermission(System.Security.Claims.ClaimsPrincipal user, string permission)
    {
        return user.HasClaim(SchoolPermissions.ClaimType, permission)
            || user.HasClaim(SchoolPermissions.ClaimType, SchoolPermissions.SystemAdmin)
            || RoleHasSeededPermission(user, permission);
    }

    private static bool HasAnyPermission(System.Security.Claims.ClaimsPrincipal user, IEnumerable<string> permissions)
    {
        return permissions.Any(permission => HasPermission(user, permission));
    }

    private static bool RoleHasSeededPermission(System.Security.Claims.ClaimsPrincipal user, string permission)
    {
        return SchoolRolePermissions.Map.Any(rolePermissions =>
            user.IsInRole(rolePermissions.Key)
            && rolePermissions.Value.Contains(permission, StringComparer.OrdinalIgnoreCase));
    }

    private static AuthorizationBuilder AddPermissionPolicy(
        this AuthorizationBuilder builder,
        string policyName,
        string permission)
    {
        return builder.AddPolicy(policyName, policy =>
            policy.RequireAssertion(context => HasPermission(context.User, permission)));
    }

    private static JwtBearerEvents CreateBearerEvents(
        Func<TokenValidatedContext, Task>? onTokenValidated = null)
    {
        return new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"].ToString();
                if (!string.IsNullOrWhiteSpace(accessToken) &&
                    (context.HttpContext.Request.Path.StartsWithSegments("/hubs/student-chat") ||
                     context.HttpContext.Request.Path.StartsWithSegments("/hubs/student-portal")))
                {
                    context.Token = accessToken;
                }

                return Task.CompletedTask;
            },
            OnTokenValidated = onTokenValidated ?? (_ => Task.CompletedTask)
        };
    }

    private static string? GetRequestToken(HttpRequest request)
    {
        var authorization = request.Headers.Authorization.ToString();
        const string bearerPrefix = "Bearer ";

        if (authorization.StartsWith(bearerPrefix, StringComparison.OrdinalIgnoreCase))
        {
            return authorization[bearerPrefix.Length..].Trim();
        }

        var accessToken = request.Query["access_token"].ToString();
        return string.IsNullOrWhiteSpace(accessToken) ? null : accessToken;
    }

    private static string? TryReadIssuer(string? token)
    {
        if (string.IsNullOrWhiteSpace(token))
        {
            return null;
        }

        try
        {
            using var payload = ReadJwtPayload(token);
            return payload.RootElement.TryGetProperty("iss", out var issuer)
                ? issuer.GetString()
                : null;
        }
        catch
        {
            return null;
        }
    }

    private static bool IsKeycloakIssuer(string? issuer, KeycloakSettings settings)
    {
        if (string.IsNullOrWhiteSpace(issuer))
        {
            return false;
        }

        var normalizedIssuer = issuer.TrimEnd('/');
        return normalizedIssuer.Equals(settings.Authority.TrimEnd('/'), StringComparison.OrdinalIgnoreCase)
            || normalizedIssuer.Equals(settings.ValidIssuer.TrimEnd('/'), StringComparison.OrdinalIgnoreCase);
    }

    private static void AddKeycloakAuthorizationClaims(
        System.Security.Claims.ClaimsPrincipal? principal,
        string? token)
    {
        if (principal?.Identity is not System.Security.Claims.ClaimsIdentity identity ||
            string.IsNullOrWhiteSpace(token))
        {
            return;
        }

        var roles = ExtractKeycloakRoles(token)
            .Select(NormalizeKnownRole)
            .Where(role => !string.IsNullOrWhiteSpace(role))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();

        var existingRoles = new HashSet<string>(
            identity.FindAll(System.Security.Claims.ClaimTypes.Role).Select(claim => claim.Value),
            StringComparer.OrdinalIgnoreCase);

        foreach (var role in roles.Where(role => !existingRoles.Contains(role)))
        {
            identity.AddClaim(new System.Security.Claims.Claim(System.Security.Claims.ClaimTypes.Role, role));
        }

        var existingPermissions = new HashSet<string>(
            identity.FindAll(SchoolPermissions.ClaimType).Select(claim => claim.Value),
            StringComparer.OrdinalIgnoreCase);

        foreach (var permission in roles
                     .SelectMany(SchoolRolePermissions.ForRole)
                     .Distinct(StringComparer.OrdinalIgnoreCase)
                     .Where(permission => !existingPermissions.Contains(permission)))
        {
            identity.AddClaim(new System.Security.Claims.Claim(SchoolPermissions.ClaimType, permission));
        }

        AddClaimIfMissing(identity, System.Security.Claims.ClaimTypes.NameIdentifier, "sub", token);
        AddClaimIfMissing(identity, System.Security.Claims.ClaimTypes.Email, "email", token);
        AddClaimIfMissing(identity, System.Security.Claims.ClaimTypes.Name, "name", token);
    }

    private static IEnumerable<string> ExtractKeycloakRoles(string token)
    {
        using var payload = ReadJwtPayload(token);
        var root = payload.RootElement;

        if (root.TryGetProperty("realm_access", out var realmAccess) &&
            realmAccess.TryGetProperty("roles", out var realmRoles))
        {
            foreach (var role in ReadRoleArray(realmRoles))
            {
                yield return role;
            }
        }

        if (root.TryGetProperty("resource_access", out var resourceAccess))
        {
            foreach (var client in resourceAccess.EnumerateObject())
            {
                if (!client.Value.TryGetProperty("roles", out var clientRoles))
                {
                    continue;
                }

                foreach (var role in ReadRoleArray(clientRoles))
                {
                    yield return role;
                }
            }
        }
    }

    private static IEnumerable<string> ReadRoleArray(JsonElement roles)
    {
        if (roles.ValueKind != JsonValueKind.Array)
        {
            yield break;
        }

        foreach (var roleElement in roles.EnumerateArray())
        {
            var role = roleElement.GetString();
            if (string.IsNullOrWhiteSpace(role) ||
                role.StartsWith("default-roles-", StringComparison.OrdinalIgnoreCase) ||
                role.Equals("offline_access", StringComparison.OrdinalIgnoreCase) ||
                role.Equals("uma_authorization", StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            yield return role;
        }
    }

    private static string NormalizeKnownRole(string role)
    {
        return SchoolRoles.All.FirstOrDefault(
                knownRole => knownRole.Equals(role, StringComparison.OrdinalIgnoreCase))
            ?? role;
    }

    private static void AddClaimIfMissing(
        System.Security.Claims.ClaimsIdentity identity,
        string claimType,
        string jwtPropertyName,
        string token)
    {
        if (identity.HasClaim(claim => claim.Type == claimType))
        {
            return;
        }

        using var payload = ReadJwtPayload(token);
        if (payload.RootElement.TryGetProperty(jwtPropertyName, out var claimValue) &&
            !string.IsNullOrWhiteSpace(claimValue.GetString()))
        {
            identity.AddClaim(new System.Security.Claims.Claim(claimType, claimValue.GetString()!));
        }
    }

    private static JsonDocument ReadJwtPayload(string token)
    {
        var parts = token.Split('.');
        if (parts.Length < 2)
        {
            throw new InvalidOperationException("Token is not a JWT.");
        }

        var payloadBytes = Base64UrlEncoder.DecodeBytes(parts[1]);
        return JsonDocument.Parse(payloadBytes);
    }
}
