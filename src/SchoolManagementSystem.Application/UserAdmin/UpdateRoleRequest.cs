namespace SchoolManagementSystem.Application.UserAdmin;

public sealed record UpdateRoleRequest(
    string Name,
    string? Description,
    IReadOnlyCollection<string> Permissions);
