using Microsoft.Extensions.Options;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Dashboard;
using SchoolManagementSystem.Application.Students;
using SchoolManagementSystem.Infrastructure.Caching;

namespace SchoolManagementSystem.Infrastructure.Services;

internal sealed class CachedStudentQueryService(
    StudentQueryService inner,
    ISchoolCache cache,
    IOptions<SchoolCacheOptions> cacheOptions) : IStudentQueryService
{
    private TimeSpan DashboardTtl => TimeSpan.FromMinutes(Math.Max(1, cacheOptions.Value.DashboardMinutes));

    public Task<IReadOnlyList<StudentDto>> SearchAsync(string? search, string? gradeLevel, CancellationToken cancellationToken)
    {
        return inner.SearchAsync(search, gradeLevel, cancellationToken);
    }

    public Task<StudentDto?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        return inner.GetByIdAsync(id, cancellationToken);
    }

    public Task<DashboardViewModel> GetDashboardAsync(CancellationToken cancellationToken)
    {
        return cache.GetOrCreateAsync(
            SchoolCacheKeys.OperationsDashboard,
            inner.GetDashboardAsync,
            DashboardTtl,
            cancellationToken);
    }
}
