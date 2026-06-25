using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Telemetry;

namespace SchoolManagementSystem.Worker;

public sealed class Worker(
    IServiceScopeFactory scopeFactory,
    ILogger<Worker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(60));

        await RunCycleAsync(stoppingToken);

        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            await RunCycleAsync(stoppingToken);
        }
    }

    private async Task RunCycleAsync(CancellationToken stoppingToken)
    {
        using var scope = scopeFactory.CreateScope();
        var telemetry = scope.ServiceProvider.GetRequiredService<ITelemetryEventService>();

        await telemetry.RecordAsync(
            new RecordTelemetryEventRequest(
                "background.attendance-reconciliation",
                "worker",
                "information",
                """{"job":"attendance-reconciliation","status":"scheduled"}"""),
            "SchoolManagementSystem.Worker",
            stoppingToken);

        logger.LogInformation("Background school operations cycle completed at {Time}", DateTimeOffset.UtcNow);
    }
}
