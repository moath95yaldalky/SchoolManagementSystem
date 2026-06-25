using SchoolManagementSystem.Application.Telemetry;

namespace SchoolManagementSystem.Application.Abstractions;

public interface ITelemetryEventService
{
    Task<TelemetryEventDto> RecordAsync(RecordTelemetryEventRequest request, string actor, CancellationToken cancellationToken);
    Task<IReadOnlyList<TelemetryEventDto>> GetRecentAsync(int take, CancellationToken cancellationToken);
}
