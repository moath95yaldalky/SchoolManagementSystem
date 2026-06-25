namespace SchoolManagementSystem.Application.Telemetry;

public sealed record RecordTelemetryEventRequest(
    string Name,
    string Category,
    string Severity,
    string? Payload);
