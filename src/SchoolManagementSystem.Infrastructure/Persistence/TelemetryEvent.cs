namespace SchoolManagementSystem.Infrastructure.Persistence;

public sealed class TelemetryEvent
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string Name { get; set; }
    public required string Category { get; set; }
    public required string Severity { get; set; }
    public string? TraceId { get; set; }
    public string? SpanId { get; set; }
    public string? Actor { get; set; }
    public string? Payload { get; set; }
    public DateTimeOffset OccurredAt { get; set; } = DateTimeOffset.UtcNow;
}
