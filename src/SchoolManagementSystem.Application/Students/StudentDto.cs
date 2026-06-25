namespace SchoolManagementSystem.Application.Students;

public sealed record StudentDto(
    int Id,
    string StudentNumber,
    string FirstName,
    string LastName,
    string FullName,
    string GradeLevel,
    string Status,
    DateOnly EnrollmentDate,
    string? GuardianEmail,
    string? GuardianPhone);
