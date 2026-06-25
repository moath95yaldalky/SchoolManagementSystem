using Microsoft.Extensions.Options;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.UserAdmin;
using SchoolManagementSystem.Infrastructure.Caching;

namespace SchoolManagementSystem.Infrastructure.Services;

internal sealed class CachedUserAdministrationService(
    UserAdministrationService inner,
    ISchoolCache cache,
    IOptions<SchoolCacheOptions> cacheOptions) : IUserAdministrationService
{
    private TimeSpan RbacTtl => TimeSpan.FromMinutes(Math.Max(1, cacheOptions.Value.RbacMinutes));

    public IReadOnlyCollection<PermissionDto> GetPermissionCatalog()
    {
        return inner.GetPermissionCatalog();
    }

    public async Task<IReadOnlyList<AdminUserDto>> GetUsersAsync(CancellationToken cancellationToken)
    {
        return await cache.GetOrCreateAsync(
            SchoolCacheKeys.UserAdminUsers,
            async token => (await inner.GetUsersAsync(token)).ToList(),
            RbacTtl,
            cancellationToken);
    }

    public Task<AdminUserDto> CreateUserAsync(CreateUserRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateUserAsync(request, token), cancellationToken);
    }

    public Task<AdminUserDto?> UpdateUserAsync(Guid id, UpdateUserRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.UpdateUserAsync(id, request, token), cancellationToken);
    }

    public async Task<bool> DeleteUserAsync(Guid id, CancellationToken cancellationToken)
    {
        var deleted = await inner.DeleteUserAsync(id, cancellationToken);
        if (deleted)
        {
            await InvalidateRbacAsync(cancellationToken);
        }

        return deleted;
    }

    public async Task<IReadOnlyList<RoleDto>> GetRolesAsync(CancellationToken cancellationToken)
    {
        return await cache.GetOrCreateAsync(
            SchoolCacheKeys.UserAdminRoles,
            async token => (await inner.GetRolesAsync(token)).ToList(),
            RbacTtl,
            cancellationToken);
    }

    public Task<RoleDto> CreateRoleAsync(CreateRoleRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateRoleAsync(request, token), cancellationToken);
    }

    public Task<RoleDto?> UpdateRoleAsync(Guid id, UpdateRoleRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.UpdateRoleAsync(id, request, token), cancellationToken);
    }

    public async Task<bool> DeleteRoleAsync(Guid id, CancellationToken cancellationToken)
    {
        var deleted = await inner.DeleteRoleAsync(id, cancellationToken);
        if (deleted)
        {
            await InvalidateRbacAsync(cancellationToken);
        }

        return deleted;
    }

    private async Task<T> MutateAsync<T>(Func<CancellationToken, Task<T>> action, CancellationToken cancellationToken)
    {
        var result = await action(cancellationToken);
        await InvalidateRbacAsync(cancellationToken);
        return result;
    }

    private Task InvalidateRbacAsync(CancellationToken cancellationToken)
    {
        return cache.RemoveManyAsync(
            [
                SchoolCacheKeys.UserAdminUsers,
                SchoolCacheKeys.UserAdminRoles,
                SchoolCacheKeys.UserAdminPermissionCatalog
            ],
            cancellationToken);
    }
}
