namespace SchoolManagementSystem.Application.UserAdmin;

public sealed record AdminUserDto(
    Guid Id,
    string Email,
    string DisplayName,
    bool IsActive,
    IReadOnlyCollection<string> Roles);
