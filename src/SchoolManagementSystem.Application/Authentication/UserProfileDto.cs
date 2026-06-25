namespace SchoolManagementSystem.Application.Authentication;

public sealed record UserProfileDto(
    Guid Id,
    string DisplayName,
    string Email,
    IReadOnlyCollection<string> Roles,
    IReadOnlyCollection<string> Permissions);
