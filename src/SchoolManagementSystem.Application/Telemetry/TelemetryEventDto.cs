namespace SchoolManagementSystem.Application.Telemetry;

public sealed record TelemetryEventDto(
    Guid Id,
    string Name,
    string Category,
    string Severity,
    string? TraceId,
    DateTimeOffset OccurredAt);
