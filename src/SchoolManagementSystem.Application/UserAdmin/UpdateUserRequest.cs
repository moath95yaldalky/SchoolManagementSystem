namespace SchoolManagementSystem.Application.UserAdmin;

public sealed record UpdateUserRequest(
    string Email,
    string DisplayName,
    string? Password,
    IReadOnlyCollection<string> Roles,
    bool IsActive);
