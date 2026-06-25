using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Students;
using SchoolManagementSystem.Domain.Entities;
using SchoolManagementSystem.Infrastructure.Persistence;

namespace SchoolManagementSystem.Infrastructure.Services;

public sealed class StudentCommandService(
    SchoolWriteDbContext dbContext,
    ILogger<StudentCommandService> logger) : IStudentCommandService
{
    public async Task<StudentDto> CreateAsync(CreateStudentRequest request, string actor, CancellationToken cancellationToken)
    {
        var section = await ResolveSectionAsync(request.SectionId, request.GradeLevel, cancellationToken);
        var admissionNo = FirstNonBlank(request.AdmissionNo, request.StudentNumber)
            ?? throw new InvalidOperationException("Admission number is required.");

        var student = new Student
        {
            AdmissionNo = admissionNo,
            SectionId = section.Id,
            FirstName = Required(request.FirstName, "First name"),
            LastName = Required(request.LastName, "Last name"),
            Dob = request.Dob,
            Gender = TrimOrNull(request.Gender),
            Email = TrimOrNull(request.Email),
            Phone = TrimOrNull(request.Phone)
        };

        await AttachGuardianAsync(student, request.GuardianEmail, request.GuardianPhone, cancellationToken);

        dbContext.Students.Add(student);
        await dbContext.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Student {AdmissionNo} created by {Actor}", student.AdmissionNo, actor);
        return await LoadStudentDtoAsync(student.Id, cancellationToken)
            ?? StudentMappings.ToDto(student);
    }

    public async Task<StudentDto?> UpdateAsync(int id, UpdateStudentRequest request, string actor, CancellationToken cancellationToken)
    {
        var student = await dbContext.Students
            .Include(item => item.Parents)
                .ThenInclude(link => link.Parent)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken);

        if (student is null)
        {
            return null;
        }

        if (request.SectionId.HasValue || !string.IsNullOrWhiteSpace(request.GradeLevel))
        {
            var section = await ResolveSectionAsync(request.SectionId, request.GradeLevel, cancellationToken);
            student.SectionId = section.Id;
        }

        student.FirstName = Required(request.FirstName, "First name");
        student.LastName = Required(request.LastName, "Last name");
        student.Dob = request.Dob;
        student.Gender = TrimOrNull(request.Gender);
        student.Email = TrimOrNull(request.Email);
        student.Phone = TrimOrNull(request.Phone);

        await UpsertGuardianAsync(student, request.GuardianEmail, request.GuardianPhone, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Student {AdmissionNo} updated by {Actor}", student.AdmissionNo, actor);
        return await LoadStudentDtoAsync(student.Id, cancellationToken);
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var student = await dbContext.Students.FirstOrDefaultAsync(item => item.Id == id, cancellationToken);
        if (student is null)
        {
            return false;
        }

        var fees = await dbContext.Fees
            .Include(fee => fee.Payments)
            .Where(fee => fee.StudentId == id)
            .ToListAsync(cancellationToken);

        dbContext.Payments.RemoveRange(fees.SelectMany(fee => fee.Payments));
        dbContext.Fees.RemoveRange(fees);
        dbContext.Marks.RemoveRange(dbContext.Marks.Where(item => item.StudentId == id));
        dbContext.Attendances.RemoveRange(dbContext.Attendances.Where(item => item.StudentId == id));
        dbContext.StudentParents.RemoveRange(dbContext.StudentParents.Where(item => item.StudentId == id));
        dbContext.Students.Remove(student);

        await dbContext.SaveChangesAsync(cancellationToken);
        logger.LogWarning("Student {AdmissionNo} deleted", student.AdmissionNo);

        return true;
    }

    private async Task<StudentDto?> LoadStudentDtoAsync(int id, CancellationToken cancellationToken)
    {
        var student = await dbContext.Students
            .AsNoTracking()
            .Include(item => item.Section)
                .ThenInclude(section => section!.Class)
                    .ThenInclude(schoolClass => schoolClass!.AcademicYear)
            .Include(item => item.Parents)
                .ThenInclude(link => link.Parent)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken);

        return student is null ? null : StudentMappings.ToDto(student);
    }

    private async Task<SchoolSection> ResolveSectionAsync(int? sectionId, string? gradeLevel, CancellationToken cancellationToken)
    {
        if (sectionId.HasValue)
        {
            var section = await dbContext.Sections.FirstOrDefaultAsync(item => item.Id == sectionId, cancellationToken);
            return section ?? throw new InvalidOperationException($"Section '{sectionId}' was not found.");
        }

        if (!string.IsNullOrWhiteSpace(gradeLevel))
        {
            var level = gradeLevel.Trim();
            var section = await dbContext.Sections
                .Include(item => item.Class)
                .OrderBy(item => item.Name)
                .FirstOrDefaultAsync(item => item.Class != null && item.Class.Name == level, cancellationToken);

            if (section is not null)
            {
                return section;
            }
        }

        return await dbContext.Sections
            .OrderBy(item => item.ClassId)
            .ThenBy(item => item.Name)
            .FirstOrDefaultAsync(cancellationToken)
            ?? throw new InvalidOperationException("Create at least one class section before adding students.");
    }

    private async Task AttachGuardianAsync(Student student, string? guardianEmail, string? guardianPhone, CancellationToken cancellationToken)
    {
        var email = TrimOrNull(guardianEmail);
        var phone = TrimOrNull(guardianPhone);
        if (email is null && phone is null)
        {
            return;
        }

        var parent = email is null
            ? null
            : await dbContext.Parents.FirstOrDefaultAsync(item => item.Email == email, cancellationToken);

        parent ??= new Parent
        {
            FirstName = "Guardian",
            LastName = student.LastName,
            Email = email,
            Phone = phone
        };

        student.Parents.Add(new StudentParent
        {
            Student = student,
            Parent = parent,
            Relationship = "Guardian"
        });
    }

    private async Task UpsertGuardianAsync(Student student, string? guardianEmail, string? guardianPhone, CancellationToken cancellationToken)
    {
        var link = student.Parents.FirstOrDefault();
        if (link?.Parent is not null)
        {
            link.Parent.Email = TrimOrNull(guardianEmail);
            link.Parent.Phone = TrimOrNull(guardianPhone);
            return;
        }

        await AttachGuardianAsync(student, guardianEmail, guardianPhone, cancellationToken);
    }

    private static string Required(string? value, string label)
    {
        var trimmed = TrimOrNull(value);
        return trimmed ?? throw new InvalidOperationException($"{label} is required.");
    }

    private static string? FirstNonBlank(params string?[] values)
    {
        return values.Select(TrimOrNull).FirstOrDefault(value => value is not null);
    }

    private static string? TrimOrNull(string? value)
    {
        return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }
}
