using SchoolManagementSystem.Application.Students;

namespace SchoolManagementSystem.Application.Abstractions;

public interface IStudentCommandService
{
    Task<StudentDto> CreateAsync(CreateStudentRequest request, string actor, CancellationToken cancellationToken);
    Task<StudentDto?> UpdateAsync(int id, UpdateStudentRequest request, string actor, CancellationToken cancellationToken);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken);
}
