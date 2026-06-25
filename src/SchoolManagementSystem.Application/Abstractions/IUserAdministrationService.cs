using SchoolManagementSystem.Application.UserAdmin;

namespace SchoolManagementSystem.Application.Abstractions;

public interface IUserAdministrationService
{
    IReadOnlyCollection<PermissionDto> GetPermissionCatalog();
    Task<IReadOnlyList<AdminUserDto>> GetUsersAsync(CancellationToken cancellationToken);
    Task<AdminUserDto> CreateUserAsync(CreateUserRequest request, CancellationToken cancellationToken);
    Task<AdminUserDto?> UpdateUserAsync(Guid id, UpdateUserRequest request, CancellationToken cancellationToken);
    Task<bool> DeleteUserAsync(Guid id, CancellationToken cancellationToken);
    Task<IReadOnlyList<RoleDto>> GetRolesAsync(CancellationToken cancellationToken);
    Task<RoleDto> CreateRoleAsync(CreateRoleRequest request, CancellationToken cancellationToken);
    Task<RoleDto?> UpdateRoleAsync(Guid id, UpdateRoleRequest request, CancellationToken cancellationToken);
    Task<bool> DeleteRoleAsync(Guid id, CancellationToken cancellationToken);
}
