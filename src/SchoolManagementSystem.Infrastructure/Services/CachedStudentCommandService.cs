using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Students;
using SchoolManagementSystem.Infrastructure.Caching;

namespace SchoolManagementSystem.Infrastructure.Services;

internal sealed class CachedStudentCommandService(
    StudentCommandService inner,
    ISchoolCache cache) : IStudentCommandService
{
    public Task<StudentDto> CreateAsync(CreateStudentRequest request, string actor, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAsync(request, actor, token), cancellationToken);
    }

    public Task<StudentDto?> UpdateAsync(int id, UpdateStudentRequest request, string actor, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.UpdateAsync(id, request, actor, token), cancellationToken);
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken cancellationToken)
    {
        var deleted = await inner.DeleteAsync(id, cancellationToken);
        if (deleted)
        {
            await InvalidateReadModelsAsync(cancellationToken);
        }

        return deleted;
    }

    private async Task<T> MutateAsync<T>(Func<CancellationToken, Task<T>> action, CancellationToken cancellationToken)
    {
        var result = await action(cancellationToken);
        await InvalidateReadModelsAsync(cancellationToken);
        return result;
    }

    private Task InvalidateReadModelsAsync(CancellationToken cancellationToken)
    {
        return cache.RemoveManyAsync(
            [
                SchoolCacheKeys.EducationReferenceData,
                SchoolCacheKeys.OperationsDashboard,
                SchoolCacheKeys.ChatStudents
            ],
            cancellationToken);
    }
}
