using SchoolManagementSystem.Domain.Common;

namespace SchoolManagementSystem.Domain.Entities;

public sealed class Enrollment : AuditableEntity
{
    public Guid StudentId { get; set; }
    public Student? Student { get; set; }
    public Guid CourseId { get; set; }
    public Course? Course { get; set; }
    public required string AcademicTerm { get; set; }
    public DateOnly EnrolledOn { get; set; } = DateOnly.FromDateTime(DateTime.UtcNow);
    public string? FinalGrade { get; set; }
}
