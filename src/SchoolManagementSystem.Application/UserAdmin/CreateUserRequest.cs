namespace SchoolManagementSystem.Application.UserAdmin;

public sealed record CreateUserRequest(
    string Email,
    string DisplayName,
    string Password,
    IReadOnlyCollection<string> Roles,
    bool IsActive);
