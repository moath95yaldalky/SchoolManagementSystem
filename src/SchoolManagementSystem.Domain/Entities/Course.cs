using SchoolManagementSystem.Domain.Common;

namespace SchoolManagementSystem.Domain.Entities;

public sealed class Course : AuditableEntity
{
    public required string Code { get; set; }
    public required string Name { get; set; }
    public int Credits { get; set; }
    public int Capacity { get; set; }
    public string? TeacherName { get; set; }
    public ICollection<Enrollment> Enrollments { get; set; } = [];
}
