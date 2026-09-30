using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Authentication;
using SchoolManagementSystem.Domain.Constants;
using SchoolManagementSystem.Infrastructure.Authentication;
using SchoolManagementSystem.Infrastructure.Identity;

namespace SchoolManagementSystem.Infrastructure.Services;

public sealed class IdentityService(
    UserManager<ApplicationUser> userManager,
    RoleManager<ApplicationRole> roleManager,
    IOptions<JwtSettings> jwtOptions) : IIdentityService
{
    private readonly JwtSettings _jwtSettings = jwtOptions.Value;

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken)
    {
        var user = await userManager.FindByEmailAsync(request.Username)
            ?? await userManager.FindByNameAsync(request.Username);

        if (user is null || !user.IsActive || !await userManager.CheckPasswordAsync(user, request.Password))
        {
            throw new InvalidOperationException("Invalid username or password.");
        }

        return await CreateAuthResponseAsync(user);
    }

    public async Task<AuthResponse> RegisterAsync(RegisterUserRequest request, CancellationToken cancellationToken)
    {
        var role = SchoolRoles.All.Contains(request.Role, StringComparer.OrdinalIgnoreCase)
            ? SchoolRoles.All.First(item => item.Equals(request.Role, StringComparison.OrdinalIgnoreCase))
            : SchoolRoles.Student;

        if (!await roleManager.RoleExistsAsync(role))
        {
            await roleManager.CreateAsync(new ApplicationRole { Name = role, Description = $"{role} access" });
        }

        var user = new ApplicationUser
        {
            UserName = request.Email,
            Email = request.Email,
            DisplayName = request.DisplayName,
            EmailConfirmed = true
        };

        var createResult = await userManager.CreateAsync(user, request.Password);
        if (!createResult.Succeeded)
        {
            throw new InvalidOperationException(string.Join("; ", createResult.Errors.Select(error => error.Description)));
        }

        var roleResult = await userManager.AddToRoleAsync(user, role);
        if (!roleResult.Succeeded)
        {
            throw new InvalidOperationException(string.Join("; ", roleResult.Errors.Select(error => error.Description)));
        }

        return await CreateAuthResponseAsync(user);
    }

    public async Task<UserProfileDto?> GetProfileAsync(ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        var userId = userManager.GetUserId(principal);
        if (Guid.TryParse(userId, out var id))
        {
            var user = await userManager.FindByIdAsync(id.ToString());
            if (user is not null)
            {
                return await CreateProfileAsync(user);
            }
        }

        return CreateExternalProfile(principal);
    }

    private async Task<AuthResponse> CreateAuthResponseAsync(ApplicationUser user)
    {
        var roles = await userManager.GetRolesAsync(user);
        var permissions = await GetPermissionsForRolesAsync(roles);
        var expiresAt = DateTimeOffset.UtcNow.AddMinutes(_jwtSettings.ExpirationMinutes);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Name, user.DisplayName),
            new(ClaimTypes.Email, user.Email ?? string.Empty)
        };

        claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));
        claims.AddRange(permissions.Select(permission => new Claim(SchoolPermissions.ClaimType, permission)));

        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtSettings.SigningKey));
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: _jwtSettings.Issuer,
            audience: _jwtSettings.Audience,
            claims: claims,
            expires: expiresAt.UtcDateTime,
            signingCredentials: credentials);

        return new AuthResponse(
            new JwtSecurityTokenHandler().WriteToken(token),
            expiresAt,
            new UserProfileDto(
                user.Id,
                user.DisplayName,
                user.Email ?? user.UserName ?? string.Empty,
                roles.ToArray(),
                permissions));
    }

    private async Task<UserProfileDto> CreateProfileAsync(ApplicationUser user)
    {
        var roles = await userManager.GetRolesAsync(user);
        var permissions = await GetPermissionsForRolesAsync(roles);
        return new UserProfileDto(
            user.Id,
            user.DisplayName,
            user.Email ?? user.UserName ?? string.Empty,
            roles.ToArray(),
            permissions);
    }

    private async Task<string[]> GetPermissionsForRolesAsync(IEnumerable<string> roleNames)
    {
        var permissions = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var roleName in roleNames)
        {
            var role = await roleManager.FindByNameAsync(roleName);
            if (role is null)
            {
                continue;
            }

            var claims = await roleManager.GetClaimsAsync(role);
            foreach (var claim in claims.Where(claim => claim.Type == SchoolPermissions.ClaimType))
            {
                permissions.Add(claim.Value);
            }
        }

        return permissions.OrderBy(permission => permission).ToArray();
    }

    private static UserProfileDto? CreateExternalProfile(ClaimsPrincipal principal)
    {
        var subject = principal.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? principal.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (string.IsNullOrWhiteSpace(subject))
        {
            return null;
        }

        var externalSubject = subject!;
        var emailClaim = principal.FindFirstValue(ClaimTypes.Email)
            ?? principal.FindFirstValue(JwtRegisteredClaimNames.Email)
            ?? principal.FindFirstValue("preferred_username");
        var email = string.IsNullOrWhiteSpace(emailClaim) ? externalSubject : emailClaim!;

        var displayName = principal.FindFirstValue(ClaimTypes.Name)
            ?? principal.FindFirstValue("name")
            ?? principal.FindFirstValue("preferred_username")
            ?? email
            ?? externalSubject;

        var roles = principal.FindAll(ClaimTypes.Role)
            .Select(claim => NormalizeKnownRole(claim.Value))
            .Where(role => SchoolRoles.All.Contains(role, StringComparer.OrdinalIgnoreCase))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(role => role)
            .ToArray();

        var permissions = principal.FindAll(SchoolPermissions.ClaimType)
            .Select(claim => claim.Value)
            .Concat(roles.SelectMany(SchoolRolePermissions.ForRole))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .OrderBy(permission => permission)
            .ToArray();

        return new UserProfileDto(
            CreateStableGuid(externalSubject),
            displayName,
            email!,
            roles,
            permissions);
    }

    private static string NormalizeKnownRole(string role)
    {
        return SchoolRoles.All.FirstOrDefault(
                knownRole => knownRole.Equals(role, StringComparison.OrdinalIgnoreCase))
            ?? role;
    }

    private static Guid CreateStableGuid(string value)
    {
        if (Guid.TryParse(value, out var parsed))
        {
            return parsed;
        }

        var bytes = MD5.HashData(Encoding.UTF8.GetBytes(value));
        return new Guid(bytes);
    }
}
