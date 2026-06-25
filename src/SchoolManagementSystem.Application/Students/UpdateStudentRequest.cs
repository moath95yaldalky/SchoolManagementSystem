namespace SchoolManagementSystem.Application.Students;

public sealed class UpdateStudentRequest
{
    public int? SectionId { get; init; }
    public string? FirstName { get; init; }
    public string? LastName { get; init; }
    public string? GradeLevel { get; init; }
    public string? Status { get; init; }
    public DateOnly? Dob { get; init; }
    public string? Gender { get; init; }
    public string? Email { get; init; }
    public string? Phone { get; init; }
    public string? GuardianEmail { get; init; }
    public string? GuardianPhone { get; init; }
}
