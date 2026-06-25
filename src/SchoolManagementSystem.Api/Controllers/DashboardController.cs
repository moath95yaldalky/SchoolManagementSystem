using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Dashboard;
using SchoolManagementSystem.Infrastructure.Authorization;

namespace SchoolManagementSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = RbacPolicies.OperationsReaders)]
public sealed class DashboardController(IStudentQueryService studentQueryService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<DashboardViewModel>> Get(CancellationToken cancellationToken)
    {
        return Ok(await studentQueryService.GetDashboardAsync(cancellationToken));
    }
}
