using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Domain.Constants;
using SchoolManagementSystem.Infrastructure.Authorization;

namespace SchoolManagementSystem.Api.Hubs;

[Authorize(Policy = RbacPolicies.StudentPortalReaders)]
public sealed class StudentPortalHub(IStudentChatService studentChatService) : Hub
{
    public async Task JoinStudentPortal(int studentId)
    {
        await EnsureCanUseStudentAsync(studentId);
        await Groups.AddToGroupAsync(Context.ConnectionId, StudentGroup(studentId), Context.ConnectionAborted);
    }

    public async Task LeaveStudentPortal(int studentId)
    {
        await EnsureCanUseStudentAsync(studentId);
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, StudentGroup(studentId), Context.ConnectionAborted);
    }

    public static string StudentGroup(int studentId) => $"student-portal:{studentId}";

    private async Task EnsureCanUseStudentAsync(int studentId)
    {
        if (CanChooseStudent())
        {
            return;
        }

        var email = Context.User?.FindFirstValue(ClaimTypes.Email);
        var displayName = Context.User?.FindFirstValue(ClaimTypes.Name);
        if (string.IsNullOrWhiteSpace(email) && string.IsNullOrWhiteSpace(displayName))
        {
            throw new HubException("The signed-in user is not linked to a student account.");
        }

        var student = await studentChatService.GetStudentForUserAsync(email, displayName, Context.ConnectionAborted);
        if (student?.Id != studentId)
        {
            throw new HubException("You can only use the student account linked to your login.");
        }
    }

    private bool CanChooseStudent()
    {
        return Context.User?.IsInRole(SchoolRoles.Administrator) == true
            || Context.User?.IsInRole(SchoolRoles.SuperAdmin) == true
            || Context.User?.IsInRole(SchoolRoles.Admin) == true
            || Context.User?.HasClaim(SchoolPermissions.ClaimType, SchoolPermissions.SystemAdmin) == true;
    }
}
