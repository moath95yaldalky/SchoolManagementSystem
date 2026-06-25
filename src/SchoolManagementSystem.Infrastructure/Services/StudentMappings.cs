using SchoolManagementSystem.Application.Students;
using SchoolManagementSystem.Domain.Entities;

namespace SchoolManagementSystem.Infrastructure.Services;

internal static class StudentMappings
{
    public static StudentDto ToDto(Student student)
    {
        var guardian = student.Parents
            .Select(link => link.Parent)
            .FirstOrDefault(parent => parent is not null);

        var academicYear = student.Section?.Class?.AcademicYear;
        var enrollmentDate = academicYear?.StartDate ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var gradeLevel = student.Section?.Class?.Name ?? "Unassigned";

        return new StudentDto(
            student.Id,
            student.AdmissionNo,
            student.FirstName,
            student.LastName,
            $"{student.FirstName} {student.LastName}",
            gradeLevel,
            "Active",
            enrollmentDate,
            guardian?.Email,
            guardian?.Phone);
    }
}
