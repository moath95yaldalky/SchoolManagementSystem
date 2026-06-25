namespace SchoolManagementSystem.Domain.Entities;

public sealed class StudentChatMessage
{
    public int Id { get; set; }
    public int SenderStudentId { get; set; }
    public Student? SenderStudent { get; set; }
    public int RecipientStudentId { get; set; }
    public Student? RecipientStudent { get; set; }
    public required string Body { get; set; }
    public DateTimeOffset SentAt { get; set; }
    public DateTimeOffset? ReadAt { get; set; }
    public ICollection<StudentChatAttachment> Attachments { get; set; } = [];
}
