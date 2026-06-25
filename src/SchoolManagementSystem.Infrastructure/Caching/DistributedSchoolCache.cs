using System.Text.Json;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Logging;

namespace SchoolManagementSystem.Infrastructure.Caching;

internal sealed class DistributedSchoolCache(
    IDistributedCache cache,
    ILogger<DistributedSchoolCache> logger) : ISchoolCache
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<T> GetOrCreateAsync<T>(
        string key,
        Func<CancellationToken, Task<T>> factory,
        TimeSpan absoluteExpirationRelativeToNow,
        CancellationToken cancellationToken)
    {
        try
        {
            var payload = await cache.GetStringAsync(key, cancellationToken);
            if (!string.IsNullOrWhiteSpace(payload))
            {
                var value = JsonSerializer.Deserialize<T>(payload, JsonOptions);
                if (value is not null)
                {
                    return value;
                }
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Unable to read cache key {CacheKey}. Falling back to source data.", key);
        }

        var result = await factory(cancellationToken);

        try
        {
            var payload = JsonSerializer.Serialize(result, JsonOptions);
            await cache.SetStringAsync(
                key,
                payload,
                new DistributedCacheEntryOptions
                {
                    AbsoluteExpirationRelativeToNow = absoluteExpirationRelativeToNow
                },
                cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Unable to write cache key {CacheKey}.", key);
        }

        return result;
    }

    public async Task RemoveAsync(string key, CancellationToken cancellationToken)
    {
        try
        {
            await cache.RemoveAsync(key, cancellationToken);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Unable to remove cache key {CacheKey}.", key);
        }
    }

    public async Task RemoveManyAsync(IEnumerable<string> keys, CancellationToken cancellationToken)
    {
        foreach (var key in keys.Distinct(StringComparer.Ordinal))
        {
            await RemoveAsync(key, cancellationToken);
        }
    }
}
