namespace SchoolManagementSystem.Application.UserAdmin;

public sealed record CreateRoleRequest(
    string Name,
    string? Description,
    IReadOnlyCollection<string> Permissions);
