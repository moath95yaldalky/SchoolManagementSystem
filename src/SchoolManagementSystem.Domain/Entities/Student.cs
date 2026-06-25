namespace SchoolManagementSystem.Domain.Entities;

public sealed class Student
{
    public int Id { get; set; }
    public required string AdmissionNo { get; set; }
    public int SectionId { get; set; }
    public SchoolSection? Section { get; set; }
    public required string FirstName { get; set; }
    public required string LastName { get; set; }
    public DateOnly? Dob { get; set; }
    public string? Gender { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public ICollection<StudentParent> Parents { get; set; } = [];
    public ICollection<Attendance> Attendances { get; set; } = [];
    public ICollection<Marks> Marks { get; set; } = [];
    public ICollection<Fee> Fees { get; set; } = [];
    public ICollection<AssignmentSubmission> AssignmentSubmissions { get; set; } = [];
    public ICollection<StudentTransportAssignment> TransportAssignments { get; set; } = [];
    public ICollection<CommunicationMessageRecipient> CommunicationRecipients { get; set; } = [];
    public ICollection<StudentChatMessage> SentChatMessages { get; set; } = [];
    public ICollection<StudentChatMessage> ReceivedChatMessages { get; set; } = [];
}
