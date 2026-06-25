using SchoolManagementSystem.Application.Students;

namespace SchoolManagementSystem.Api.Gateway;

public interface IStudentGatewayClient
{
    Task<IReadOnlyList<StudentDto>> SearchAsync(string? search, string? gradeLevel, CancellationToken cancellationToken);

    Task<StudentDto?> GetByIdAsync(int id, CancellationToken cancellationToken);
}
