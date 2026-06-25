namespace SchoolManagementSystem.Infrastructure.Caching;

internal interface ISchoolCache
{
    Task<T> GetOrCreateAsync<T>(
        string key,
        Func<CancellationToken, Task<T>> factory,
        TimeSpan absoluteExpirationRelativeToNow,
        CancellationToken cancellationToken);

    Task RemoveAsync(string key, CancellationToken cancellationToken);

    Task RemoveManyAsync(IEnumerable<string> keys, CancellationToken cancellationToken);
}
