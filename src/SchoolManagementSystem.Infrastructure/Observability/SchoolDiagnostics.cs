using System.Diagnostics;
using System.Diagnostics.Metrics;

namespace SchoolManagementSystem.Infrastructure.Observability;

public static class SchoolDiagnostics
{
    public const string ActivitySourceName = "SchoolManagementSystem";
    public const string MeterName = "SchoolManagementSystem";

    public static readonly ActivitySource ActivitySource = new(ActivitySourceName);
    public static readonly Meter Meter = new(MeterName);
}
