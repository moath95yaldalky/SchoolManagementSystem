namespace SchoolManagementSystem.Infrastructure.Authentication;

public sealed class JwtSettings
{
    public const string SectionName = "Jwt";

    public string Issuer { get; set; } = "SchoolManagementSystem";
    public string Audience { get; set; } = "SchoolManagementSystem.Web";
    public string SigningKey { get; set; } = "CHANGE_ME_TO_A_64_CHARACTER_DEVELOPMENT_SECRET_FOR_LOCAL_RUNS_2026";
    public int ExpirationMinutes { get; set; } = 120;
}
