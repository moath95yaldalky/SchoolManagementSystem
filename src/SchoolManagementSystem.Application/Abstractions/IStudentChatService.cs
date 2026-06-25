using SchoolManagementSystem.Application.Chat;

namespace SchoolManagementSystem.Application.Abstractions;

public interface IStudentChatService
{
    Task<IReadOnlyList<StudentChatStudentDto>> GetStudentsAsync(CancellationToken cancellationToken);

    Task<IReadOnlyList<StudentChatStudentDto>> GetConversationPeersAsync(
        int studentId,
        CancellationToken cancellationToken);

    Task<StudentChatStudentDto?> GetStudentForUserAsync(
        string? email,
        string? displayName,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<StudentChatMessageDto>> GetConversationAsync(
        int studentId,
        int peerStudentId,
        int take,
        CancellationToken cancellationToken);

    Task<StudentChatMessageDto> SendMessageAsync(
        SendStudentChatMessageRequest request,
        CancellationToken cancellationToken);

    Task<StudentChatMessageDto> SendMessageWithAttachmentsAsync(
        SendStudentChatMessageWithAttachmentsRequest request,
        CancellationToken cancellationToken);

    Task<StudentChatAttachmentFileDto?> GetAttachmentAsync(
        int attachmentId,
        CancellationToken cancellationToken);

    Task<int> MarkConversationReadAsync(
        MarkStudentChatReadRequest request,
        CancellationToken cancellationToken);

    Task<int> GetUnreadCountAsync(int studentId, CancellationToken cancellationToken);

    Task<IReadOnlyList<StudentChatUnreadSummaryDto>> GetUnreadSummaryAsync(
        int studentId,
        CancellationToken cancellationToken);
}
