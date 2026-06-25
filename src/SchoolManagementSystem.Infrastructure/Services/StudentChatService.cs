using Microsoft.EntityFrameworkCore;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Chat;
using SchoolManagementSystem.Domain.Entities;
using SchoolManagementSystem.Infrastructure.Persistence;

namespace SchoolManagementSystem.Infrastructure.Services;

public sealed class StudentChatService(
    SchoolReadDbContext readDbContext,
    SchoolWriteDbContext writeDbContext) : IStudentChatService
{
    private const int MaxAttachmentsPerMessage = 5;
    private const long MaxAttachmentBytes = 10 * 1024 * 1024;

    public async Task<IReadOnlyList<StudentChatStudentDto>> GetStudentsAsync(CancellationToken cancellationToken)
    {
        var students = await readDbContext.Students
            .AsNoTracking()
            .Include(student => student.Section)
                .ThenInclude(section => section!.Class)
            .OrderBy(student => student.LastName)
            .ThenBy(student => student.FirstName)
            .ToListAsync(cancellationToken);

        return students.Select(student => MapStudent(student)).ToList();
    }

    public async Task<IReadOnlyList<StudentChatStudentDto>> GetConversationPeersAsync(
        int studentId,
        CancellationToken cancellationToken)
    {
        var students = await readDbContext.Students
            .AsNoTracking()
            .Include(student => student.Section)
                .ThenInclude(section => section!.Class)
            .ToListAsync(cancellationToken);

        var latestMessages = await readDbContext.StudentChatMessages
            .AsNoTracking()
            .Include(message => message.Attachments)
            .Where(message => message.SenderStudentId == studentId || message.RecipientStudentId == studentId)
            .OrderByDescending(message => message.SentAt)
            .ToListAsync(cancellationToken);

        var latestMessageByPeer = latestMessages
            .GroupBy(message => message.SenderStudentId == studentId
                ? message.RecipientStudentId
                : message.SenderStudentId)
            .ToDictionary(group => group.Key, group => group.First());

        return students
            .Select(student =>
            {
                latestMessageByPeer.TryGetValue(student.Id, out var latestMessage);
                return MapStudent(student, latestMessage);
            })
            .OrderBy(student => student.Id == studentId ? 1 : 0)
            .ThenByDescending(student => student.LastMessageAt.HasValue)
            .ThenByDescending(student => student.LastMessageAt)
            .ThenBy(student => student.FullName)
            .ToList();
    }

    public async Task<StudentChatStudentDto?> GetStudentForUserAsync(
        string? email,
        string? displayName,
        CancellationToken cancellationToken)
    {
        var normalizedEmail = Normalize(email);
        var normalizedDisplayName = Normalize(displayName);
        if (normalizedEmail is null && normalizedDisplayName is null)
        {
            return null;
        }

        var students = await readDbContext.Students
            .AsNoTracking()
            .Include(item => item.Section)
                .ThenInclude(section => section!.Class)
            .ToListAsync(cancellationToken);

        var student = normalizedEmail is null
            ? null
            : students.FirstOrDefault(student => Normalize(student.Email) == normalizedEmail);

        student ??= normalizedDisplayName is null
            ? null
            : students.FirstOrDefault(student => Normalize(StudentName(student)) == normalizedDisplayName);

        return student is null ? null : MapStudent(student);
    }

    public async Task<IReadOnlyList<StudentChatMessageDto>> GetConversationAsync(
        int studentId,
        int peerStudentId,
        int take,
        CancellationToken cancellationToken)
    {
        var limit = Math.Clamp(take, 1, 200);

        var messages = await readDbContext.StudentChatMessages
            .AsNoTracking()
            .Include(message => message.SenderStudent)
            .Include(message => message.RecipientStudent)
            .Include(message => message.Attachments)
            .Where(message =>
                (message.SenderStudentId == studentId && message.RecipientStudentId == peerStudentId) ||
                (message.SenderStudentId == peerStudentId && message.RecipientStudentId == studentId))
            .OrderByDescending(message => message.SentAt)
            .Take(limit)
            .ToListAsync(cancellationToken);

        return messages
            .OrderBy(message => message.SentAt)
            .Select(MapMessage)
            .ToList();
    }

    public async Task<StudentChatMessageDto> SendMessageAsync(
        SendStudentChatMessageRequest request,
        CancellationToken cancellationToken)
    {
        var body = request.Body.Trim();
        if (request.SenderStudentId <= 0 || request.RecipientStudentId <= 0)
        {
            throw new InvalidOperationException("Sender and recipient students are required.");
        }

        if (request.SenderStudentId == request.RecipientStudentId)
        {
            throw new InvalidOperationException("Sender and recipient must be different students.");
        }

        if (string.IsNullOrWhiteSpace(body))
        {
            throw new InvalidOperationException("Message body is required.");
        }

        if (body.Length > 2000)
        {
            throw new InvalidOperationException("Message body cannot exceed 2000 characters.");
        }

        var students = await writeDbContext.Students
            .Where(student => student.Id == request.SenderStudentId || student.Id == request.RecipientStudentId)
            .ToDictionaryAsync(student => student.Id, cancellationToken);

        if (!students.ContainsKey(request.SenderStudentId))
        {
            throw new InvalidOperationException($"Sender student '{request.SenderStudentId}' was not found.");
        }

        if (!students.ContainsKey(request.RecipientStudentId))
        {
            throw new InvalidOperationException($"Recipient student '{request.RecipientStudentId}' was not found.");
        }

        var message = new StudentChatMessage
        {
            SenderStudentId = request.SenderStudentId,
            RecipientStudentId = request.RecipientStudentId,
            Body = body,
            SentAt = DateTimeOffset.UtcNow
        };

        writeDbContext.StudentChatMessages.Add(message);
        await writeDbContext.SaveChangesAsync(cancellationToken);

        message.SenderStudent = students[request.SenderStudentId];
        message.RecipientStudent = students[request.RecipientStudentId];

        return MapMessage(message);
    }

    public async Task<StudentChatMessageDto> SendMessageWithAttachmentsAsync(
        SendStudentChatMessageWithAttachmentsRequest request,
        CancellationToken cancellationToken)
    {
        var body = request.Body?.Trim() ?? string.Empty;
        var attachments = request.Attachments ?? [];
        if (request.SenderStudentId <= 0 || request.RecipientStudentId <= 0)
        {
            throw new InvalidOperationException("Sender and recipient students are required.");
        }

        if (request.SenderStudentId == request.RecipientStudentId)
        {
            throw new InvalidOperationException("Sender and recipient must be different students.");
        }

        if (string.IsNullOrWhiteSpace(body) && attachments.Count == 0)
        {
            throw new InvalidOperationException("Message body or attachment is required.");
        }

        if (body.Length > 2000)
        {
            throw new InvalidOperationException("Message body cannot exceed 2000 characters.");
        }

        if (attachments.Count > MaxAttachmentsPerMessage)
        {
            throw new InvalidOperationException($"A message can include up to {MaxAttachmentsPerMessage} attachments.");
        }

        var students = await writeDbContext.Students
            .Where(student => student.Id == request.SenderStudentId || student.Id == request.RecipientStudentId)
            .ToDictionaryAsync(student => student.Id, cancellationToken);

        if (!students.ContainsKey(request.SenderStudentId))
        {
            throw new InvalidOperationException($"Sender student '{request.SenderStudentId}' was not found.");
        }

        if (!students.ContainsKey(request.RecipientStudentId))
        {
            throw new InvalidOperationException($"Recipient student '{request.RecipientStudentId}' was not found.");
        }

        var sentAt = DateTimeOffset.UtcNow;
        var message = new StudentChatMessage
        {
            SenderStudentId = request.SenderStudentId,
            RecipientStudentId = request.RecipientStudentId,
            Body = body,
            SentAt = sentAt
        };

        foreach (var upload in attachments)
        {
            ValidateAttachment(upload);
            message.Attachments.Add(new StudentChatAttachment
            {
                FileName = CleanFileName(upload.FileName),
                ContentType = CleanContentType(upload.ContentType),
                Size = upload.Size,
                Content = upload.Content,
                CreatedAt = sentAt
            });
        }

        writeDbContext.StudentChatMessages.Add(message);
        await writeDbContext.SaveChangesAsync(cancellationToken);

        message.SenderStudent = students[request.SenderStudentId];
        message.RecipientStudent = students[request.RecipientStudentId];

        return MapMessage(message);
    }

    public async Task<StudentChatAttachmentFileDto?> GetAttachmentAsync(
        int attachmentId,
        CancellationToken cancellationToken)
    {
        var attachment = await readDbContext.StudentChatAttachments
            .AsNoTracking()
            .Include(item => item.Message)
            .FirstOrDefaultAsync(item => item.Id == attachmentId, cancellationToken);

        if (attachment?.Message is null)
        {
            return null;
        }

        return new StudentChatAttachmentFileDto(
            attachment.Id,
            attachment.MessageId,
            attachment.Message.SenderStudentId,
            attachment.Message.RecipientStudentId,
            attachment.FileName,
            attachment.ContentType,
            attachment.Size,
            attachment.Content);
    }

    public async Task<int> MarkConversationReadAsync(
        MarkStudentChatReadRequest request,
        CancellationToken cancellationToken)
    {
        var unreadMessages = await writeDbContext.StudentChatMessages
            .Where(message =>
                message.RecipientStudentId == request.StudentId &&
                message.SenderStudentId == request.PeerStudentId &&
                message.ReadAt == null)
            .ToListAsync(cancellationToken);

        if (unreadMessages.Count == 0)
        {
            return 0;
        }

        var readAt = DateTimeOffset.UtcNow;
        foreach (var message in unreadMessages)
        {
            message.ReadAt = readAt;
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        return unreadMessages.Count;
    }

    public Task<int> GetUnreadCountAsync(int studentId, CancellationToken cancellationToken)
    {
        return readDbContext.StudentChatMessages
            .AsNoTracking()
            .CountAsync(message => message.RecipientStudentId == studentId && message.ReadAt == null, cancellationToken);
    }

    public async Task<IReadOnlyList<StudentChatUnreadSummaryDto>> GetUnreadSummaryAsync(
        int studentId,
        CancellationToken cancellationToken)
    {
        return await readDbContext.StudentChatMessages
            .AsNoTracking()
            .Where(message => message.RecipientStudentId == studentId && message.ReadAt == null)
            .GroupBy(message => message.SenderStudentId)
            .Select(group => new StudentChatUnreadSummaryDto(
                studentId,
                group.Key,
                group.Count()))
            .ToListAsync(cancellationToken);
    }

    private static StudentChatStudentDto MapStudent(Student student, StudentChatMessage? latestMessage = null)
    {
        return new StudentChatStudentDto(
            student.Id,
            student.AdmissionNo,
            StudentName(student),
            student.Section?.Class?.Name ?? "Unassigned",
            student.SectionId,
            student.Section?.Name,
            student.Email,
            latestMessage?.SentAt,
            latestMessage is null ? null : Preview(latestMessage),
            false);
    }

    private static StudentChatMessageDto MapMessage(StudentChatMessage message)
    {
        return new StudentChatMessageDto(
            message.Id,
            message.SenderStudentId,
            StudentName(message.SenderStudent, message.SenderStudentId),
            message.RecipientStudentId,
            StudentName(message.RecipientStudent, message.RecipientStudentId),
            message.Body,
            message.SentAt,
            message.ReadAt,
            message.Attachments
                .OrderBy(attachment => attachment.Id)
                .Select(MapAttachment)
                .ToList());
    }

    private static StudentChatAttachmentDto MapAttachment(StudentChatAttachment attachment)
    {
        return new StudentChatAttachmentDto(
            attachment.Id,
            attachment.FileName,
            attachment.ContentType,
            attachment.Size,
            $"/api/student-chat/attachments/{attachment.Id}");
    }

    private static string Preview(StudentChatMessage message)
    {
        var body = message.Body.Trim();
        if (!string.IsNullOrWhiteSpace(body))
        {
            return body.Length <= 120 ? body : $"{body[..117]}...";
        }

        var attachment = message.Attachments
            .OrderBy(item => item.Id)
            .FirstOrDefault();

        return attachment is null ? "Attachment" : $"Attachment: {attachment.FileName}";
    }

    private static void ValidateAttachment(StudentChatAttachmentUpload attachment)
    {
        if (attachment.Content.Length == 0 || attachment.Size <= 0)
        {
            throw new InvalidOperationException("Attached files cannot be empty.");
        }

        if (attachment.Size > MaxAttachmentBytes || attachment.Content.LongLength > MaxAttachmentBytes)
        {
            throw new InvalidOperationException("Each attachment must be 10 MB or smaller.");
        }
    }

    private static string CleanFileName(string fileName)
    {
        var name = Path.GetFileName(fileName.Trim());
        if (string.IsNullOrWhiteSpace(name))
        {
            return "attachment";
        }

        return name.Length <= 255 ? name : name[..255];
    }

    private static string CleanContentType(string contentType)
    {
        var type = string.IsNullOrWhiteSpace(contentType)
            ? "application/octet-stream"
            : contentType.Trim();

        return type.Length <= 120 ? type : type[..120];
    }

    private static string StudentName(Student? student, int id)
    {
        return student is null ? $"Student {id}" : StudentName(student);
    }

    private static string StudentName(Student student)
    {
        return $"{student.FirstName} {student.LastName}";
    }

    private static string? Normalize(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? null
            : value.Trim().ToLowerInvariant();
    }
}
