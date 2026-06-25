namespace SchoolManagementSystem.Application.Authentication;

public sealed record RegisterUserRequest(
    string Email,
    string DisplayName,
    string Password,
    string Role);
