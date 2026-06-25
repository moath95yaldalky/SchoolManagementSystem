namespace SchoolManagementSystem.Application.Students;

public sealed class CreateStudentRequest
{
    public string? StudentNumber { get; init; }
    public string? AdmissionNo { get; init; }
    public int? SectionId { get; init; }
    public string? FirstName { get; init; }
    public string? LastName { get; init; }
    public string? GradeLevel { get; init; }
    public DateOnly? EnrollmentDate { get; init; }
    public DateOnly? Dob { get; init; }
    public string? Gender { get; init; }
    public string? Email { get; init; }
    public string? Phone { get; init; }
    public string? GuardianEmail { get; init; }
    public string? GuardianPhone { get; init; }
}
