using SchoolManagementSystem.Application.Dashboard;
using SchoolManagementSystem.Application.Students;

namespace SchoolManagementSystem.Application.Abstractions;

public interface IStudentQueryService
{
    Task<IReadOnlyList<StudentDto>> SearchAsync(string? search, string? gradeLevel, CancellationToken cancellationToken);
    Task<StudentDto?> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task<DashboardViewModel> GetDashboardAsync(CancellationToken cancellationToken);
}
