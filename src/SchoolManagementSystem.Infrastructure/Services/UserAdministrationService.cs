using System.Security.Claims;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.UserAdmin;
using SchoolManagementSystem.Domain.Constants;
using SchoolManagementSystem.Infrastructure.Identity;

namespace SchoolManagementSystem.Infrastructure.Services;

public sealed class UserAdministrationService(
    UserManager<ApplicationUser> userManager,
    RoleManager<ApplicationRole> roleManager,
    ILogger<UserAdministrationService> logger) : IUserAdministrationService
{
    private static readonly string[] ProtectedRoleNames =
    [
        SchoolRoles.Administrator
    ];

    public IReadOnlyCollection<PermissionDto> GetPermissionCatalog()
    {
        return SchoolPermissions.Catalog
            .Select(permission => new PermissionDto(permission.Key, permission.Name, permission.Description))
            .ToList();
    }

    public async Task<IReadOnlyList<AdminUserDto>> GetUsersAsync(CancellationToken cancellationToken)
    {
        var users = await userManager.Users
            .OrderBy(user => user.DisplayName)
            .ThenBy(user => user.Email)
            .ToListAsync(cancellationToken);

        var results = new List<AdminUserDto>();
        foreach (var user in users)
        {
            results.Add(await ToUserDtoAsync(user));
        }

        return results;
    }

    public async Task<AdminUserDto> CreateUserAsync(CreateUserRequest request, CancellationToken cancellationToken)
    {
        var roles = await NormalizeRoleNamesAsync(request.Roles);
        var user = new ApplicationUser
        {
            UserName = request.Email.Trim(),
            Email = request.Email.Trim(),
            DisplayName = request.DisplayName.Trim(),
            EmailConfirmed = true,
            IsActive = request.IsActive
        };

        var createResult = await userManager.CreateAsync(user, request.Password);
        EnsureSucceeded(createResult, "Unable to create user.");

        var roleResult = await userManager.AddToRolesAsync(user, roles);
        EnsureSucceeded(roleResult, "Unable to assign roles.");

        logger.LogInformation("User {Email} created with roles {Roles}", user.Email, string.Join(", ", roles));
        return await ToUserDtoAsync(user);
    }

    public async Task<AdminUserDto?> UpdateUserAsync(Guid id, UpdateUserRequest request, CancellationToken cancellationToken)
    {
        var user = await userManager.FindByIdAsync(id.ToString());
        if (user is null)
        {
            return null;
        }

        var roles = await NormalizeRoleNamesAsync(request.Roles);
        user.Email = request.Email.Trim();
        user.UserName = request.Email.Trim();
        user.DisplayName = request.DisplayName.Trim();
        user.IsActive = request.IsActive;

        var updateResult = await userManager.UpdateAsync(user);
        EnsureSucceeded(updateResult, "Unable to update user.");

        if (!string.IsNullOrWhiteSpace(request.Password))
        {
            if (await userManager.HasPasswordAsync(user))
            {
                EnsureSucceeded(await userManager.RemovePasswordAsync(user), "Unable to reset password.");
            }

            EnsureSucceeded(await userManager.AddPasswordAsync(user, request.Password), "Unable to set password.");
        }

        var currentRoles = await userManager.GetRolesAsync(user);
        var removeRoles = currentRoles.Except(roles, StringComparer.OrdinalIgnoreCase).ToArray();
        var addRoles = roles.Except(currentRoles, StringComparer.OrdinalIgnoreCase).ToArray();

        if (removeRoles.Length > 0)
        {
            EnsureSucceeded(await userManager.RemoveFromRolesAsync(user, removeRoles), "Unable to remove roles.");
        }

        if (addRoles.Length > 0)
        {
            EnsureSucceeded(await userManager.AddToRolesAsync(user, addRoles), "Unable to add roles.");
        }

        logger.LogInformation("User {Email} updated with roles {Roles}", user.Email, string.Join(", ", roles));
        return await ToUserDtoAsync(user);
    }

    public async Task<bool> DeleteUserAsync(Guid id, CancellationToken cancellationToken)
    {
        var user = await userManager.FindByIdAsync(id.ToString());
        if (user is null)
        {
            return false;
        }

        var result = await userManager.DeleteAsync(user);
        EnsureSucceeded(result, "Unable to delete user.");
        logger.LogWarning("User {Email} deleted", user.Email);

        return true;
    }

    public async Task<IReadOnlyList<RoleDto>> GetRolesAsync(CancellationToken cancellationToken)
    {
        var roles = await roleManager.Roles
            .OrderBy(role => role.Name)
            .ToListAsync(cancellationToken);

        var results = new List<RoleDto>();
        foreach (var role in roles)
        {
            results.Add(await ToRoleDtoAsync(role));
        }

        return results;
    }

    public async Task<RoleDto> CreateRoleAsync(CreateRoleRequest request, CancellationToken cancellationToken)
    {
        var roleName = NormalizeRoleName(request.Name);
        if (await roleManager.RoleExistsAsync(roleName))
        {
            throw new InvalidOperationException($"Role '{roleName}' already exists.");
        }

        var role = new ApplicationRole
        {
            Name = roleName,
            Description = request.Description?.Trim()
        };

        EnsureSucceeded(await roleManager.CreateAsync(role), "Unable to create role.");
        await SyncRolePermissionsAsync(role, request.Permissions);

        logger.LogInformation("Role {RoleName} created", role.Name);
        return await ToRoleDtoAsync(role);
    }

    public async Task<RoleDto?> UpdateRoleAsync(Guid id, UpdateRoleRequest request, CancellationToken cancellationToken)
    {
        var role = await roleManager.FindByIdAsync(id.ToString());
        if (role is null)
        {
            return null;
        }

        var roleName = NormalizeRoleName(request.Name);
        EnsureRoleCanBeModified(role.Name);
        if (IsProtectedRole(roleName))
        {
            throw new InvalidOperationException($"Role '{roleName}' is protected and cannot be modified.");
        }

        var existing = await roleManager.FindByNameAsync(roleName);
        if (existing is not null && existing.Id != role.Id)
        {
            throw new InvalidOperationException($"Role '{roleName}' already exists.");
        }

        role.Name = roleName;
        role.Description = request.Description?.Trim();

        EnsureSucceeded(await roleManager.UpdateAsync(role), "Unable to update role.");
        await SyncRolePermissionsAsync(role, request.Permissions);

        logger.LogInformation("Role {RoleName} updated", role.Name);
        return await ToRoleDtoAsync(role);
    }

    public async Task<bool> DeleteRoleAsync(Guid id, CancellationToken cancellationToken)
    {
        var role = await roleManager.FindByIdAsync(id.ToString());
        if (role is null)
        {
            return false;
        }

        EnsureRoleCanBeModified(role.Name);

        var usersInRole = role.Name is null ? [] : await userManager.GetUsersInRoleAsync(role.Name);
        if (usersInRole.Count > 0)
        {
            throw new InvalidOperationException($"Role '{role.Name}' is assigned to {usersInRole.Count} user(s). Remove those assignments before deleting the role.");
        }

        EnsureSucceeded(await roleManager.DeleteAsync(role), "Unable to delete role.");
        logger.LogWarning("Role {RoleName} deleted", role.Name);

        return true;
    }

    private async Task<AdminUserDto> ToUserDtoAsync(ApplicationUser user)
    {
        var roles = await userManager.GetRolesAsync(user);
        return new AdminUserDto(
            user.Id,
            user.Email ?? user.UserName ?? string.Empty,
            user.DisplayName,
            user.IsActive,
            roles.OrderBy(role => role).ToArray());
    }

    private async Task<RoleDto> ToRoleDtoAsync(ApplicationRole role)
    {
        var claims = await roleManager.GetClaimsAsync(role);
        var userCount = role.Name is null ? 0 : (await userManager.GetUsersInRoleAsync(role.Name)).Count;

        return new RoleDto(
            role.Id,
            role.Name ?? string.Empty,
            role.Description,
            claims
                .Where(claim => claim.Type == SchoolPermissions.ClaimType)
                .Select(claim => claim.Value)
                .OrderBy(permission => permission)
                .ToArray(),
            userCount,
            IsProtectedRole(role.Name));
    }

    private async Task<string[]> NormalizeRoleNamesAsync(IEnumerable<string> requestedRoles)
    {
        var roleNames = requestedRoles
            .Where(role => !string.IsNullOrWhiteSpace(role))
            .Select(NormalizeRoleName)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();

        if (roleNames.Length == 0)
        {
            throw new InvalidOperationException("At least one role is required.");
        }

        foreach (var roleName in roleNames)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                throw new InvalidOperationException($"Role '{roleName}' does not exist.");
            }
        }

        return roleNames;
    }

    private static string NormalizeRoleName(string roleName)
    {
        var normalized = roleName.Trim();
        if (string.IsNullOrWhiteSpace(normalized))
        {
            throw new InvalidOperationException("Role name is required.");
        }

        return normalized;
    }

    private static bool IsProtectedRole(string? roleName)
    {
        return !string.IsNullOrWhiteSpace(roleName)
            && ProtectedRoleNames.Contains(roleName.Trim(), StringComparer.OrdinalIgnoreCase);
    }

    private static void EnsureRoleCanBeModified(string? roleName)
    {
        if (IsProtectedRole(roleName))
        {
            throw new InvalidOperationException($"Role '{roleName}' is protected and cannot be modified.");
        }
    }

    private static string[] NormalizePermissions(IEnumerable<string> requestedPermissions)
    {
        var requested = requestedPermissions
            .Where(permission => !string.IsNullOrWhiteSpace(permission))
            .Select(permission => permission.Trim())
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToArray();

        var invalid = requested
            .Where(permission => !SchoolPermissions.All.Contains(permission, StringComparer.OrdinalIgnoreCase))
            .ToArray();

        if (invalid.Length > 0)
        {
            throw new InvalidOperationException($"Unknown permission(s): {string.Join(", ", invalid)}");
        }

        return requested;
    }

    private async Task SyncRolePermissionsAsync(ApplicationRole role, IEnumerable<string> requestedPermissions)
    {
        var permissions = NormalizePermissions(requestedPermissions);
        var currentClaims = await roleManager.GetClaimsAsync(role);
        var permissionClaims = currentClaims
            .Where(claim => claim.Type == SchoolPermissions.ClaimType)
            .ToArray();

        foreach (var claim in permissionClaims.Where(claim => !permissions.Contains(claim.Value, StringComparer.OrdinalIgnoreCase)))
        {
            EnsureSucceeded(await roleManager.RemoveClaimAsync(role, claim), "Unable to remove permission.");
        }

        var currentPermissions = permissionClaims.Select(claim => claim.Value).ToHashSet(StringComparer.OrdinalIgnoreCase);
        foreach (var permission in permissions.Where(permission => !currentPermissions.Contains(permission)))
        {
            EnsureSucceeded(
                await roleManager.AddClaimAsync(role, new Claim(SchoolPermissions.ClaimType, permission)),
                "Unable to add permission.");
        }
    }

    private static void EnsureSucceeded(IdentityResult result, string message)
    {
        if (result.Succeeded)
        {
            return;
        }

        throw new InvalidOperationException($"{message} {string.Join("; ", result.Errors.Select(error => error.Description))}");
    }
}
