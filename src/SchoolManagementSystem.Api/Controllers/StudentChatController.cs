using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Configuration;
using System.Text.Json;
using System.Security.Claims;
using SchoolManagementSystem.Api.Hubs;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Chat;
using SchoolManagementSystem.Domain.Constants;
using SchoolManagementSystem.Infrastructure.Authorization;

namespace SchoolManagementSystem.Api.Controllers;

[ApiController]
[Route("api/student-chat")]
[Authorize(Policy = RbacPolicies.StudentChatReaders)]
public sealed class StudentChatController(
    IStudentChatService studentChatService,
    IHubContext<StudentChatHub> hubContext,
    IDistributedCache imageCache,
    IConfiguration configuration) : ControllerBase
{
    private const long MaxAttachmentBytes = 10 * 1024 * 1024;
    private static readonly JsonSerializerOptions AttachmentCacheJsonOptions = new(JsonSerializerDefaults.Web);

    [HttpGet("context")]
    public async Task<ActionResult<StudentChatContextDto>> GetContext(CancellationToken cancellationToken)
    {
        var access = await GetStudentAccessAsync(null, cancellationToken);
        if (!access.IsAllowed)
        {
            return Forbid();
        }

        var students = await studentChatService.GetStudentsAsync(cancellationToken);
        return Ok(new StudentChatContextDto(
            access.StudentId,
            CanChooseStudent(),
            WithPresence(students)));
    }

    [HttpGet("students")]
    public async Task<ActionResult<IReadOnlyList<StudentChatStudentDto>>> GetStudents(CancellationToken cancellationToken)
    {
        var access = await GetStudentAccessAsync(null, cancellationToken);
        if (!access.IsAllowed)
        {
            return Forbid();
        }

        var students = await studentChatService.GetStudentsAsync(cancellationToken);
        return Ok(WithPresence(students));
    }

    [HttpGet("students/{studentId:int}/peers")]
    public async Task<ActionResult<IReadOnlyList<StudentChatStudentDto>>> GetConversationPeers(
        int studentId,
        CancellationToken cancellationToken)
    {
        var access = await GetStudentAccessAsync(studentId, cancellationToken);
        if (!access.IsAllowed)
        {
            return Forbid();
        }

        var students = await studentChatService.GetConversationPeersAsync(studentId, cancellationToken);
        return Ok(WithPresence(students));
    }

    [HttpGet("conversations/{studentId:int}/{peerStudentId:int}")]
    public async Task<ActionResult<IReadOnlyList<StudentChatMessageDto>>> GetConversation(
        int studentId,
        int peerStudentId,
        [FromQuery] int take = 100,
        CancellationToken cancellationToken = default)
    {
        var access = await GetStudentAccessAsync(studentId, cancellationToken);
        if (!access.IsAllowed)
        {
            return Forbid();
        }

        return Ok(await studentChatService.GetConversationAsync(studentId, peerStudentId, take, cancellationToken));
    }

    [HttpPost("messages")]
    [Authorize(Policy = RbacPolicies.StudentChatWriters)]
    public async Task<ActionResult<StudentChatMessageDto>> SendMessage(
        SendStudentChatMessageRequest request,
        CancellationToken cancellationToken)
    {
        try
        {
            var access = await GetStudentAccessAsync(request.SenderStudentId, cancellationToken);
            if (!access.IsAllowed)
            {
                return Forbid();
            }

            var message = await studentChatService.SendMessageAsync(request, cancellationToken);
            await PublishMessageAsync(message, cancellationToken);
            return Ok(message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("messages/with-attachments")]
    [Authorize(Policy = RbacPolicies.StudentChatWriters)]
    [RequestSizeLimit(60_000_000)]
    public async Task<ActionResult<StudentChatMessageDto>> SendMessageWithAttachments(
        [FromForm] SendStudentChatMessageForm request,
        CancellationToken cancellationToken)
    {
        try
        {
            var access = await GetStudentAccessAsync(request.SenderStudentId, cancellationToken);
            if (!access.IsAllowed)
            {
                return Forbid();
            }

            var uploads = new List<StudentChatAttachmentUpload>();
            foreach (var file in request.Attachments)
            {
                if (file.Length > MaxAttachmentBytes)
                {
                    return BadRequest(new { message = "Each attachment must be 10 MB or smaller." });
                }

                await using var stream = new MemoryStream();
                await file.CopyToAsync(stream, cancellationToken);
                uploads.Add(new StudentChatAttachmentUpload(
                    file.FileName,
                    file.ContentType,
                    file.Length,
                    stream.ToArray()));
            }

            var message = await studentChatService.SendMessageWithAttachmentsAsync(
                new SendStudentChatMessageWithAttachmentsRequest(
                    request.SenderStudentId,
                    request.RecipientStudentId,
                    request.Body,
                    uploads),
                cancellationToken);

            await PublishMessageAsync(message, cancellationToken);
            return Ok(message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("attachments/{attachmentId:int}")]
    public async Task<IActionResult> OpenAttachment(int attachmentId, CancellationToken cancellationToken)
    {
        var cachedAttachment = await GetCachedImageAttachmentAsync(attachmentId, cancellationToken);
        var attachment = cachedAttachment ?? await studentChatService.GetAttachmentAsync(attachmentId, cancellationToken);
        if (attachment is null)
        {
            return NotFound();
        }

        if (!CanChooseStudent())
        {
            var senderAccess = await GetStudentAccessAsync(attachment.SenderStudentId, cancellationToken);
            var recipientAccess = await GetStudentAccessAsync(attachment.RecipientStudentId, cancellationToken);
            if (!senderAccess.IsAllowed && !recipientAccess.IsAllowed)
            {
                return Forbid();
            }
        }

        if (IsCacheableImage(attachment.ContentType))
        {
            Response.Headers["X-Image-Cache"] = cachedAttachment is null ? "MISS" : "HIT";
            if (cachedAttachment is null)
            {
                await CacheImageAttachmentAsync(attachment, cancellationToken);
            }
        }
        else
        {
            Response.Headers["X-Image-Cache"] = "BYPASS";
        }

        Response.Headers.ContentDisposition = $"inline; filename=\"{HeaderSafeFileName(attachment.FileName)}\"";
        return File(attachment.Content, attachment.ContentType);
    }

    [HttpPost("conversations/read")]
    public async Task<ActionResult<object>> MarkConversationRead(
        MarkStudentChatReadRequest request,
        CancellationToken cancellationToken)
    {
        var access = await GetStudentAccessAsync(request.StudentId, cancellationToken);
        if (!access.IsAllowed)
        {
            return Forbid();
        }

        var updated = await studentChatService.MarkConversationReadAsync(request, cancellationToken);
        var unreadCount = await studentChatService.GetUnreadCountAsync(request.StudentId, cancellationToken);

        await hubContext.Clients.Group(StudentChatHub.StudentGroup(request.StudentId))
            .SendAsync("StudentChatUnreadCount", new { request.StudentId, unreadCount }, cancellationToken);

        return Ok(new { updated, unreadCount });
    }

    [HttpGet("unread-count/{studentId:int}")]
    public async Task<ActionResult<object>> GetUnreadCount(int studentId, CancellationToken cancellationToken)
    {
        var access = await GetStudentAccessAsync(studentId, cancellationToken);
        if (!access.IsAllowed)
        {
            return Forbid();
        }

        var unreadCount = await studentChatService.GetUnreadCountAsync(studentId, cancellationToken);
        return Ok(new { studentId, unreadCount });
    }

    [HttpGet("unread-summary/{studentId:int}")]
    public async Task<ActionResult<IReadOnlyList<StudentChatUnreadSummaryDto>>> GetUnreadSummary(
        int studentId,
        CancellationToken cancellationToken)
    {
        var access = await GetStudentAccessAsync(studentId, cancellationToken);
        if (!access.IsAllowed)
        {
            return Forbid();
        }

        return Ok(await studentChatService.GetUnreadSummaryAsync(studentId, cancellationToken));
    }

    private async Task<StudentChatAccess> GetStudentAccessAsync(int? requestedStudentId, CancellationToken cancellationToken)
    {
        if (CanChooseStudent())
        {
            return new StudentChatAccess(true, null);
        }

        var email = User.FindFirstValue(ClaimTypes.Email);
        var displayName = User.FindFirstValue(ClaimTypes.Name);
        if (string.IsNullOrWhiteSpace(email) && string.IsNullOrWhiteSpace(displayName))
        {
            return new StudentChatAccess(false, null);
        }

        var student = await studentChatService.GetStudentForUserAsync(email, displayName, cancellationToken);
        if (student is null)
        {
            return new StudentChatAccess(false, null);
        }

        if (requestedStudentId.HasValue && requestedStudentId.Value != student.Id)
        {
            return new StudentChatAccess(false, student.Id);
        }

        return new StudentChatAccess(true, student.Id);
    }

    private bool CanChooseStudent()
    {
        return User.IsInRole(SchoolRoles.Administrator)
            || User.IsInRole(SchoolRoles.SuperAdmin)
            || User.IsInRole(SchoolRoles.Admin)
            || User.HasClaim(SchoolPermissions.ClaimType, SchoolPermissions.SystemAdmin);
    }

    private async Task PublishMessageAsync(StudentChatMessageDto message, CancellationToken cancellationToken)
    {
        await hubContext.Clients.Group(StudentChatHub.StudentGroup(message.SenderStudentId))
            .SendAsync("StudentChatMessageSent", message, cancellationToken);
        await hubContext.Clients.Group(StudentChatHub.StudentGroup(message.RecipientStudentId))
            .SendAsync("StudentChatMessageReceived", message, cancellationToken);
        await hubContext.Clients.Group(StudentChatHub.StudentGroup(message.RecipientStudentId))
            .SendAsync("StudentChatNotification", StudentChatHub.ToNotification(message), cancellationToken);
    }

    private static IReadOnlyList<StudentChatStudentDto> WithPresence(IReadOnlyList<StudentChatStudentDto> students)
    {
        return students
            .Select(student => student with { IsOnline = StudentChatHub.IsStudentOnline(student.Id) })
            .ToList();
    }

    private static string HeaderSafeFileName(string fileName)
    {
        return fileName
            .Replace("\"", string.Empty, StringComparison.Ordinal)
            .Replace("\r", string.Empty, StringComparison.Ordinal)
            .Replace("\n", string.Empty, StringComparison.Ordinal);
    }

    private async Task<StudentChatAttachmentFileDto?> GetCachedImageAttachmentAsync(
        int attachmentId,
        CancellationToken cancellationToken)
    {
        var payload = await imageCache.GetAsync(ImageAttachmentCacheKey(attachmentId), cancellationToken);
        if (payload is null)
        {
            return null;
        }

        try
        {
            var cached = JsonSerializer.Deserialize<CachedStudentChatAttachment>(
                payload,
                AttachmentCacheJsonOptions);

            if (cached is null || !IsCacheableImage(cached.ContentType))
            {
                return null;
            }

            return new StudentChatAttachmentFileDto(
                cached.Id,
                cached.MessageId,
                cached.SenderStudentId,
                cached.RecipientStudentId,
                cached.FileName,
                cached.ContentType,
                cached.Size,
                cached.Content);
        }
        catch (JsonException)
        {
            await imageCache.RemoveAsync(ImageAttachmentCacheKey(attachmentId), cancellationToken);
            return null;
        }
    }

    private async Task CacheImageAttachmentAsync(
        StudentChatAttachmentFileDto attachment,
        CancellationToken cancellationToken)
    {
        if (!IsCacheableImage(attachment.ContentType))
        {
            return;
        }

        var cacheMinutes = configuration.GetValue("Cache:ImageCacheMinutes", 360);
        if (cacheMinutes <= 0)
        {
            return;
        }

        var cached = new CachedStudentChatAttachment(
            attachment.Id,
            attachment.MessageId,
            attachment.SenderStudentId,
            attachment.RecipientStudentId,
            attachment.FileName,
            attachment.ContentType,
            attachment.Size,
            attachment.Content);

        var payload = JsonSerializer.SerializeToUtf8Bytes(cached, AttachmentCacheJsonOptions);
        await imageCache.SetAsync(
            ImageAttachmentCacheKey(attachment.Id),
            payload,
            new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(cacheMinutes)
            },
            cancellationToken);
    }

    private static bool IsCacheableImage(string contentType)
    {
        return contentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase);
    }

    private static string ImageAttachmentCacheKey(int attachmentId)
    {
        return $"student-chat:image-attachments:{attachmentId}";
    }

    private sealed record StudentChatAccess(bool IsAllowed, int? StudentId);

    private sealed record CachedStudentChatAttachment(
        int Id,
        int MessageId,
        int SenderStudentId,
        int RecipientStudentId,
        string FileName,
        string ContentType,
        long Size,
        byte[] Content);

    public sealed class SendStudentChatMessageForm
    {
        public int SenderStudentId { get; set; }
        public int RecipientStudentId { get; set; }
        public string? Body { get; set; }
        public List<IFormFile> Attachments { get; set; } = [];
    }
}
