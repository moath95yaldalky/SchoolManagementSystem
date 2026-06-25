using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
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

        services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                options.Events = new JwtBearerEvents
                {
                    OnMessageReceived = context =>
                    {
                        var accessToken = context.Request.Query["access_token"].ToString();
                        if (!string.IsNullOrWhiteSpace(accessToken) &&
                            context.HttpContext.Request.Path.StartsWithSegments("/hubs/student-chat"))
                        {
                            context.Token = accessToken;
                        }

                        return Task.CompletedTask;
                    }
                };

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
}
