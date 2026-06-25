namespace SchoolManagementSystem.Infrastructure.Caching;

public sealed class SchoolCacheOptions
{
    public const string SectionName = "Cache";

    public int ReferenceDataMinutes { get; set; } = 15;

    public int DashboardMinutes { get; set; } = 2;

    public int RbacMinutes { get; set; } = 10;

    public int ChatSummarySeconds { get; set; } = 30;

    public int ImageCacheMinutes { get; set; } = 360;
}
