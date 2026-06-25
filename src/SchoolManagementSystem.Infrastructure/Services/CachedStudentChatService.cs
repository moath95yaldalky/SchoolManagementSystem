using Microsoft.Extensions.Options;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Chat;
using SchoolManagementSystem.Infrastructure.Caching;

namespace SchoolManagementSystem.Infrastructure.Services;

internal sealed class CachedStudentChatService(
    StudentChatService inner,
    ISchoolCache cache,
    IOptions<SchoolCacheOptions> cacheOptions) : IStudentChatService
{
    private TimeSpan ChatSummaryTtl => TimeSpan.FromSeconds(Math.Max(5, cacheOptions.Value.ChatSummarySeconds));

    public async Task<IReadOnlyList<StudentChatStudentDto>> GetStudentsAsync(CancellationToken cancellationToken)
    {
        return await cache.GetOrCreateAsync(
            SchoolCacheKeys.ChatStudents,
            async token => (await inner.GetStudentsAsync(token)).ToList(),
            ChatSummaryTtl,
            cancellationToken);
    }

    public async Task<IReadOnlyList<StudentChatStudentDto>> GetConversationPeersAsync(
        int studentId,
        CancellationToken cancellationToken)
    {
        return await cache.GetOrCreateAsync(
            SchoolCacheKeys.ChatPeers(studentId),
            async token => (await inner.GetConversationPeersAsync(studentId, token)).ToList(),
            ChatSummaryTtl,
            cancellationToken);
    }

    public Task<StudentChatStudentDto?> GetStudentForUserAsync(
        string? email,
        string? displayName,
        CancellationToken cancellationToken)
    {
        var normalizedEmail = NormalizeForKey(email);
        var normalizedDisplayName = NormalizeForKey(displayName);
        if (normalizedEmail == "-" && normalizedDisplayName == "-")
        {
            return inner.GetStudentForUserAsync(email, displayName, cancellationToken);
        }

        return cache.GetOrCreateAsync(
            SchoolCacheKeys.StudentByUser(normalizedEmail, normalizedDisplayName),
            token => inner.GetStudentForUserAsync(email, displayName, token),
            ChatSummaryTtl,
            cancellationToken);
    }

    public Task<IReadOnlyList<StudentChatMessageDto>> GetConversationAsync(
        int studentId,
        int peerStudentId,
        int take,
        CancellationToken cancellationToken)
    {
        return inner.GetConversationAsync(studentId, peerStudentId, take, cancellationToken);
    }

    public Task<StudentChatMessageDto> SendMessageAsync(
        SendStudentChatMessageRequest request,
        CancellationToken cancellationToken)
    {
        return MutateConversationAsync(
            token => inner.SendMessageAsync(request, token),
            request.SenderStudentId,
            request.RecipientStudentId,
            cancellationToken);
    }

    public Task<StudentChatMessageDto> SendMessageWithAttachmentsAsync(
        SendStudentChatMessageWithAttachmentsRequest request,
        CancellationToken cancellationToken)
    {
        return MutateConversationAsync(
            token => inner.SendMessageWithAttachmentsAsync(request, token),
            request.SenderStudentId,
            request.RecipientStudentId,
            cancellationToken);
    }

    public Task<StudentChatAttachmentFileDto?> GetAttachmentAsync(
        int attachmentId,
        CancellationToken cancellationToken)
    {
        return inner.GetAttachmentAsync(attachmentId, cancellationToken);
    }

    public async Task<int> MarkConversationReadAsync(
        MarkStudentChatReadRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await inner.MarkConversationReadAsync(request, cancellationToken);
        if (updated > 0)
        {
            await InvalidateConversationSummaryAsync(
                request.PeerStudentId,
                request.StudentId,
                cancellationToken);
        }

        return updated;
    }

    public Task<int> GetUnreadCountAsync(int studentId, CancellationToken cancellationToken)
    {
        return cache.GetOrCreateAsync(
            SchoolCacheKeys.UnreadCount(studentId),
            token => inner.GetUnreadCountAsync(studentId, token),
            ChatSummaryTtl,
            cancellationToken);
    }

    public async Task<IReadOnlyList<StudentChatUnreadSummaryDto>> GetUnreadSummaryAsync(
        int studentId,
        CancellationToken cancellationToken)
    {
        return await cache.GetOrCreateAsync(
            SchoolCacheKeys.UnreadSummary(studentId),
            async token => (await inner.GetUnreadSummaryAsync(studentId, token)).ToList(),
            ChatSummaryTtl,
            cancellationToken);
    }

    private async Task<StudentChatMessageDto> MutateConversationAsync(
        Func<CancellationToken, Task<StudentChatMessageDto>> action,
        int senderStudentId,
        int recipientStudentId,
        CancellationToken cancellationToken)
    {
        var message = await action(cancellationToken);
        await InvalidateConversationSummaryAsync(senderStudentId, recipientStudentId, cancellationToken);
        return message;
    }

    private Task InvalidateConversationSummaryAsync(
        int senderStudentId,
        int recipientStudentId,
        CancellationToken cancellationToken)
    {
        return cache.RemoveManyAsync(
            [
                SchoolCacheKeys.ChatPeers(senderStudentId),
                SchoolCacheKeys.ChatPeers(recipientStudentId),
                SchoolCacheKeys.UnreadCount(recipientStudentId),
                SchoolCacheKeys.UnreadSummary(recipientStudentId)
            ],
            cancellationToken);
    }

    private static string NormalizeForKey(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? "-"
            : Uri.EscapeDataString(value.Trim().ToLowerInvariant());
    }
}
