using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.UserAdmin;
using SchoolManagementSystem.Infrastructure.Authorization;

namespace SchoolManagementSystem.Api.Controllers;

[ApiController]
[Route("api/user-admin")]
public sealed class UserAdminController(IUserAdministrationService userAdministrationService) : ControllerBase
{
    [HttpGet("permissions")]
    [Authorize(Policy = RbacPolicies.PermissionAssigners)]
    public ActionResult<IReadOnlyCollection<PermissionDto>> GetPermissions()
    {
        return Ok(userAdministrationService.GetPermissionCatalog());
    }

    [HttpGet("users")]
    [Authorize(Policy = RbacPolicies.UserReaders)]
    public async Task<ActionResult<IReadOnlyList<AdminUserDto>>> GetUsers(CancellationToken cancellationToken)
    {
        return Ok(await userAdministrationService.GetUsersAsync(cancellationToken));
    }

    [HttpPost("users")]
    [Authorize(Policy = RbacPolicies.UserWriters)]
    public async Task<ActionResult<AdminUserDto>> CreateUser(
        CreateUserRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var user = await userAdministrationService.CreateUserAsync(request, cancellationToken);
            return Created($"api/user-admin/users/{user.Id}", user);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("users/{id:guid}")]
    [Authorize(Policy = RbacPolicies.UserWriters)]
    public async Task<ActionResult<AdminUserDto>> UpdateUser(
        Guid id,
        UpdateUserRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var user = await userAdministrationService.UpdateUserAsync(id, request, cancellationToken);
            return user is null ? NotFound() : Ok(user);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("users/{id:guid}")]
    [Authorize(Policy = RbacPolicies.UserWriters)]
    public async Task<IActionResult> DeleteUser(Guid id, CancellationToken cancellationToken)
    {
        try
        {
            return await userAdministrationService.DeleteUserAsync(id, cancellationToken) ? NoContent() : NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("roles")]
    [Authorize(Policy = RbacPolicies.RoleReaders)]
    public async Task<ActionResult<IReadOnlyList<RoleDto>>> GetRoles(CancellationToken cancellationToken)
    {
        return Ok(await userAdministrationService.GetRolesAsync(cancellationToken));
    }

    [HttpPost("roles")]
    [Authorize(Policy = RbacPolicies.RoleWriters)]
    [Authorize(Policy = RbacPolicies.PermissionAssigners)]
    public async Task<ActionResult<RoleDto>> CreateRole(
        CreateRoleRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var role = await userAdministrationService.CreateRoleAsync(request, cancellationToken);
            return Created($"api/user-admin/roles/{role.Id}", role);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("roles/{id:guid}")]
    [Authorize(Policy = RbacPolicies.RoleWriters)]
    [Authorize(Policy = RbacPolicies.PermissionAssigners)]
    public async Task<ActionResult<RoleDto>> UpdateRole(
        Guid id,
        UpdateRoleRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var role = await userAdministrationService.UpdateRoleAsync(id, request, cancellationToken);
            return role is null ? NotFound() : Ok(role);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("roles/{id:guid}")]
    [Authorize(Policy = RbacPolicies.RoleWriters)]
    public async Task<IActionResult> DeleteRole(Guid id, CancellationToken cancellationToken)
    {
        try
        {
            return await userAdministrationService.DeleteRoleAsync(id, cancellationToken) ? NoContent() : NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
