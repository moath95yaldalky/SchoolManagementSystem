namespace SchoolManagementSystem.Application.UserAdmin;

public sealed record RoleDto(
    Guid Id,
    string Name,
    string? Description,
    IReadOnlyCollection<string> Permissions,
    int UserCount,
    bool IsProtected);
