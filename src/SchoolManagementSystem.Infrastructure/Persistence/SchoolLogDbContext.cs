using Microsoft.EntityFrameworkCore;

namespace SchoolManagementSystem.Infrastructure.Persistence;

public sealed class SchoolLogDbContext(DbContextOptions<SchoolLogDbContext> options) : DbContext(options)
{
    public DbSet<TelemetryEvent> TelemetryEvents => Set<TelemetryEvent>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<TelemetryEvent>(entity =>
        {
            entity.ToTable("TelemetryEvents");
            entity.HasKey(log => log.Id);
            entity.HasIndex(log => log.OccurredAt);
            entity.Property(log => log.Name).HasMaxLength(200).IsRequired();
            entity.Property(log => log.Category).HasMaxLength(80).IsRequired();
            entity.Property(log => log.Severity).HasMaxLength(40).IsRequired();
            entity.Property(log => log.TraceId).HasMaxLength(64);
            entity.Property(log => log.SpanId).HasMaxLength(32);
            entity.Property(log => log.Actor).HasMaxLength(256);
        });
    }
}
