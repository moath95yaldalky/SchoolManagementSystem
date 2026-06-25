using SchoolManagementSystem.Domain.Common;

namespace SchoolManagementSystem.Domain.Entities;

public sealed class StaffMember : AuditableEntity
{
    public required string EmployeeNumber { get; set; }
    public required string FullName { get; set; }
    public required string Department { get; set; }
    public required string RoleTitle { get; set; }
    public string? Email { get; set; }
    public bool IsActive { get; set; } = true;
}
