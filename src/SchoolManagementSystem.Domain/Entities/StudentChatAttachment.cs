namespace SchoolManagementSystem.Domain.Entities;

public sealed class StudentChatAttachment
{
    public int Id { get; set; }
    public int MessageId { get; set; }
    public StudentChatMessage? Message { get; set; }
    public required string FileName { get; set; }
    public required string ContentType { get; set; }
    public long Size { get; set; }
    public byte[] Content { get; set; } = [];
    public DateTimeOffset CreatedAt { get; set; }
}
