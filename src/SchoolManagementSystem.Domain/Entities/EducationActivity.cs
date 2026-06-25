namespace SchoolManagementSystem.Domain.Entities;

public sealed class EducationActivity
{
    public int Id { get; set; }
    public required string Module { get; set; }
    public required string Action { get; set; }
    public required string EntityType { get; set; }
    public int? EntityId { get; set; }
    public required string Title { get; set; }
    public string? Details { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}
