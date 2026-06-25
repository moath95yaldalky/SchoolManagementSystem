using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System.Collections.Concurrent;
using System.Security.Claims;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Chat;
using SchoolManagementSystem.Domain.Constants;
using SchoolManagementSystem.Infrastructure.Authorization;

namespace SchoolManagementSystem.Api.Hubs;

[Authorize(Policy = RbacPolicies.StudentChatReaders)]
public sealed class StudentChatHub(IStudentChatService studentChatService) : Hub
{
    private static readonly ConcurrentDictionary<int, ConcurrentDictionary<string, byte>> StudentConnections = new();
    private static readonly ConcurrentDictionary<string, int> ConnectionStudents = new();

    public async Task JoinStudentChat(int studentId)
    {
        await EnsureCanUseStudentAsync(studentId);

        await Groups.AddToGroupAsync(Context.ConnectionId, StudentGroup(studentId), Context.ConnectionAborted);
        var becameOnline = AddPresence(studentId, Context.ConnectionId);

        var unreadCount = await studentChatService.GetUnreadCountAsync(studentId, Context.ConnectionAborted);
        await Clients.Caller.SendAsync(
            "StudentChatUnreadCount",
            new { studentId, unreadCount },
            Context.ConnectionAborted);

        if (becameOnline)
        {
            await Clients.All.SendAsync(
                "StudentChatPresenceChanged",
                new { studentId, isOnline = true },
                Context.ConnectionAborted);
        }
    }

    public async Task LeaveStudentChat(int studentId)
    {
        await EnsureCanUseStudentAsync(studentId);

        await Groups.RemoveFromGroupAsync(Context.ConnectionId, StudentGroup(studentId), Context.ConnectionAborted);
        if (RemovePresence(Context.ConnectionId, out var changedStudentId))
        {
            await Clients.All.SendAsync(
                "StudentChatPresenceChanged",
                new { studentId = changedStudentId, isOnline = false },
                Context.ConnectionAborted);
        }
    }

    public async Task<StudentChatMessageDto> SendMessage(SendStudentChatMessageRequest request)
    {
        if (!HasPermission(SchoolPermissions.StudentChatWrite))
        {
            throw new HubException("You do not have permission to send chat messages.");
        }

        await EnsureCanUseStudentAsync(request.SenderStudentId);

        var message = await studentChatService.SendMessageAsync(request, Context.ConnectionAborted);

        await Clients.Group(StudentGroup(message.SenderStudentId))
            .SendAsync("StudentChatMessageSent", message, Context.ConnectionAborted);
        await Clients.Group(StudentGroup(message.RecipientStudentId))
            .SendAsync("StudentChatMessageReceived", message, Context.ConnectionAborted);
        await Clients.Group(StudentGroup(message.RecipientStudentId))
            .SendAsync("StudentChatNotification", ToNotification(message), Context.ConnectionAborted);

        return message;
    }

    public async Task<int> MarkConversationRead(MarkStudentChatReadRequest request)
    {
        await EnsureCanUseStudentAsync(request.StudentId);

        var updated = await studentChatService.MarkConversationReadAsync(request, Context.ConnectionAborted);
        var unreadCount = await studentChatService.GetUnreadCountAsync(request.StudentId, Context.ConnectionAborted);

        await Clients.Group(StudentGroup(request.StudentId))
            .SendAsync(
                "StudentChatUnreadCount",
                new { studentId = request.StudentId, unreadCount },
                Context.ConnectionAborted);

        return updated;
    }

    public static string StudentGroup(int studentId)
    {
        return $"student-chat:{studentId}";
    }

    public static bool IsStudentOnline(int studentId)
    {
        return StudentConnections.TryGetValue(studentId, out var connections) && !connections.IsEmpty;
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        if (RemovePresence(Context.ConnectionId, out var studentId))
        {
            await Clients.All.SendAsync(
                "StudentChatPresenceChanged",
                new { studentId, isOnline = false },
                Context.ConnectionAborted);
        }

        await base.OnDisconnectedAsync(exception);
    }

    private static bool AddPresence(int studentId, string connectionId)
    {
        if (ConnectionStudents.TryGetValue(connectionId, out var previousStudentId)
            && previousStudentId != studentId)
        {
            RemovePresence(connectionId, out _);
        }

        var connections = StudentConnections.GetOrAdd(studentId, _ => new ConcurrentDictionary<string, byte>());
        var wasOffline = connections.IsEmpty;
        connections[connectionId] = 0;
        ConnectionStudents[connectionId] = studentId;
        return wasOffline;
    }

    private static bool RemovePresence(string connectionId, out int studentId)
    {
        studentId = 0;
        if (!ConnectionStudents.TryRemove(connectionId, out var trackedStudentId))
        {
            return false;
        }

        studentId = trackedStudentId;
        if (!StudentConnections.TryGetValue(trackedStudentId, out var connections))
        {
            return false;
        }

        connections.TryRemove(connectionId, out _);
        if (!connections.IsEmpty)
        {
            return false;
        }

        StudentConnections.TryRemove(trackedStudentId, out _);
        return true;
    }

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

    private bool HasPermission(string permission)
    {
        var user = Context.User;
        if (user is null)
        {
            return false;
        }

        return user.HasClaim(SchoolPermissions.ClaimType, permission)
            || user.HasClaim(SchoolPermissions.ClaimType, SchoolPermissions.SystemAdmin)
            || SchoolRolePermissions.Map.Any(rolePermissions =>
                user.IsInRole(rolePermissions.Key)
                && rolePermissions.Value.Contains(permission, StringComparer.OrdinalIgnoreCase));
    }

    public static StudentChatNotificationDto ToNotification(StudentChatMessageDto message)
    {
        return new StudentChatNotificationDto(
            message.Id,
            message.SenderStudentId,
            message.SenderStudentName,
            message.RecipientStudentId,
            Preview(message),
            message.SentAt);
    }

    private static string Preview(StudentChatMessageDto message)
    {
        var trimmed = message.Body.Trim();
        if (!string.IsNullOrWhiteSpace(trimmed))
        {
            return trimmed.Length <= 120 ? trimmed : $"{trimmed[..117]}...";
        }

        var attachment = message.Attachments.FirstOrDefault();
        return attachment is null ? "Attachment" : $"Attachment: {attachment.FileName}";
    }
}
