namespace SchoolManagementSystem.Application.Authentication;

public sealed record AuthResponse(
    string AccessToken,
    DateTimeOffset ExpiresAt,
    UserProfileDto User);
