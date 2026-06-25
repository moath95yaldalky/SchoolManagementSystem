using System.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Telemetry;
using SchoolManagementSystem.Infrastructure.Persistence;

namespace SchoolManagementSystem.Infrastructure.Services;

public sealed class TelemetryEventService(
    SchoolLogDbContext dbContext,
    ILogger<TelemetryEventService> logger) : ITelemetryEventService
{
    public async Task<TelemetryEventDto> RecordAsync(RecordTelemetryEventRequest request, string actor, CancellationToken cancellationToken)
    {
        var activity = Activity.Current;
        var log = new TelemetryEvent
        {
            Name = request.Name.Trim(),
            Category = request.Category.Trim(),
            Severity = request.Severity.Trim(),
            TraceId = activity?.TraceId.ToString(),
            SpanId = activity?.SpanId.ToString(),
            Actor = actor,
            Payload = request.Payload,
            OccurredAt = DateTimeOffset.UtcNow
        };

        dbContext.TelemetryEvents.Add(log);
        await dbContext.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Telemetry event {TelemetryEventName} recorded for {Actor}", log.Name, actor);
        return ToDto(log);
    }

    public async Task<IReadOnlyList<TelemetryEventDto>> GetRecentAsync(int take, CancellationToken cancellationToken)
    {
        var pageSize = Math.Clamp(take, 1, 100);
        var events = await dbContext.TelemetryEvents
            .AsNoTracking()
            .OrderByDescending(item => item.OccurredAt)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return events.Select(ToDto).ToList();
    }

    private static TelemetryEventDto ToDto(TelemetryEvent log)
    {
        return new TelemetryEventDto(log.Id, log.Name, log.Category, log.Severity, log.TraceId, log.OccurredAt);
    }
}
