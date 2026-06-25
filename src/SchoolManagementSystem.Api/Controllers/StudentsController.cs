using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SchoolManagementSystem.Api.Gateway;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Students;
using SchoolManagementSystem.Infrastructure.Authorization;

namespace SchoolManagementSystem.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class StudentsController(
    IStudentGatewayClient studentGatewayClient,
    IStudentCommandService studentCommandService) : ControllerBase
{
    [HttpGet]
    [Authorize(Policy = RbacPolicies.StudentReaders)]
    public async Task<ActionResult<IReadOnlyList<StudentDto>>> Search(
        [FromQuery] string? search,
        [FromQuery] string? gradeLevel,
        CancellationToken cancellationToken)
    {
        return Ok(await studentGatewayClient.SearchAsync(search, gradeLevel, cancellationToken));
    }

    [HttpGet("{id:int}")]
    [Authorize(Policy = RbacPolicies.StudentReaders)]
    public async Task<ActionResult<StudentDto>> Get(int id, CancellationToken cancellationToken)
    {
        var student = await studentGatewayClient.GetByIdAsync(id, cancellationToken);
        return student is null ? NotFound() : Ok(student);
    }

    [HttpPost]
    [Authorize(Policy = RbacPolicies.StudentWriters)]
    public async Task<ActionResult<StudentDto>> Create(CreateStudentRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var actor = User.Identity?.Name ?? "api";
            var student = await studentCommandService.CreateAsync(request, actor, cancellationToken);
            return CreatedAtAction(nameof(Get), new { id = student.Id }, student);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    [Authorize(Policy = RbacPolicies.StudentWriters)]
    public async Task<ActionResult<StudentDto>> Update(int id, UpdateStudentRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var actor = User.Identity?.Name ?? "api";
            var student = await studentCommandService.UpdateAsync(id, request, actor, cancellationToken);
            return student is null ? NotFound() : Ok(student);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("{id:int}")]
    [Authorize(Policy = RbacPolicies.StudentWriters)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        return await studentCommandService.DeleteAsync(id, cancellationToken) ? NoContent() : NotFound();
    }
}
