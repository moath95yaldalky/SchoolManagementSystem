namespace SchoolManagementSystem.Application.Chat;

public sealed record StudentChatStudentDto(
    int Id,
    string StudentNumber,
    string FullName,
    string GradeLevel,
    int? SectionId,
    string? SectionName,
    string? Email,
    DateTimeOffset? LastMessageAt,
    string? LastMessagePreview,
    bool IsOnline);

public sealed record StudentChatContextDto(
    int? CurrentStudentId,
    bool CanChooseStudent,
    IReadOnlyList<StudentChatStudentDto> Students);

public sealed record StudentChatAttachmentDto(
    int Id,
    string FileName,
    string ContentType,
    long Size,
    string DownloadUrl);

public sealed record StudentChatMessageDto(
    int Id,
    int SenderStudentId,
    string SenderStudentName,
    int RecipientStudentId,
    string RecipientStudentName,
    string Body,
    DateTimeOffset SentAt,
    DateTimeOffset? ReadAt,
    IReadOnlyList<StudentChatAttachmentDto> Attachments);

public sealed record StudentChatNotificationDto(
    int MessageId,
    int SenderStudentId,
    string SenderStudentName,
    int RecipientStudentId,
    string Preview,
    DateTimeOffset SentAt);

public sealed record SendStudentChatMessageRequest(
    int SenderStudentId,
    int RecipientStudentId,
    string Body);

public sealed record StudentChatAttachmentUpload(
    string FileName,
    string ContentType,
    long Size,
    byte[] Content);

public sealed record SendStudentChatMessageWithAttachmentsRequest(
    int SenderStudentId,
    int RecipientStudentId,
    string? Body,
    IReadOnlyList<StudentChatAttachmentUpload> Attachments);

public sealed record StudentChatAttachmentFileDto(
    int Id,
    int MessageId,
    int SenderStudentId,
    int RecipientStudentId,
    string FileName,
    string ContentType,
    long Size,
    byte[] Content);

public sealed record MarkStudentChatReadRequest(
    int StudentId,
    int PeerStudentId);

public sealed record StudentChatUnreadSummaryDto(
    int StudentId,
    int PeerStudentId,
    int UnreadCount);
