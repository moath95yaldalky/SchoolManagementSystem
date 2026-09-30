namespace SchoolManagementSystem.Infrastructure.Authentication;

public sealed class KeycloakSettings
{
    public const string SectionName = "Keycloak";

    public bool Enabled { get; set; }
    public string Authority { get; set; } = "http://localhost:8084/realms/SchoolManagementSystem";
    public string MetadataAddress { get; set; } = string.Empty;
    public string ValidIssuer { get; set; } = "http://localhost:8084/realms/SchoolManagementSystem";
    public bool ValidateAudience { get; set; }
    public string Audience { get; set; } = "school-api";
}
