using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Telemetry;
using SchoolManagementSystem.Infrastructure.Authorization;

namespace SchoolManagementSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class TelemetryController(ITelemetryEventService telemetryEventService) : ControllerBase
{
    [HttpGet("events")]
    [Authorize(Policy = RbacPolicies.TelemetryReaders)]
    public async Task<ActionResult<IReadOnlyList<TelemetryEventDto>>> Recent(
        [FromQuery] int take,
        CancellationToken cancellationToken)
    {
        return Ok(await telemetryEventService.GetRecentAsync(take <= 0 ? 25 : take, cancellationToken));
    }

    [HttpPost("events")]
    [Authorize]
    public async Task<ActionResult<TelemetryEventDto>> Record(
        RecordTelemetryEventRequest request,
        CancellationToken cancellationToken)
    {
        var actor = User.Identity?.Name ?? "api";
        return Ok(await telemetryEventService.RecordAsync(request, actor, cancellationToken));
    }
}
