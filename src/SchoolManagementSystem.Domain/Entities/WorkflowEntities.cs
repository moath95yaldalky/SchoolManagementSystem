namespace SchoolManagementSystem.Domain.Entities;

public sealed class WorkflowDefinition
{
    public int Id { get; set; }
    public required string Key { get; set; }
    public required string Name { get; set; }
    public required string Module { get; set; }
    public required string EntityType { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; }
    public ICollection<WorkflowStep> Steps { get; set; } = [];
    public ICollection<WorkflowTransition> Transitions { get; set; } = [];
    public ICollection<WorkflowInstance> Instances { get; set; } = [];
}

public sealed class WorkflowStep
{
    public int Id { get; set; }
    public int WorkflowDefinitionId { get; set; }
    public WorkflowDefinition? Definition { get; set; }
    public required string Code { get; set; }
    public required string Name { get; set; }
    public int SortOrder { get; set; }
    public bool IsStart { get; set; }
    public bool IsTerminal { get; set; }
    public string? RequiredPermission { get; set; }
    public ICollection<WorkflowTransition> OutgoingTransitions { get; set; } = [];
    public ICollection<WorkflowTransition> IncomingTransitions { get; set; } = [];
    public ICollection<WorkflowInstance> Instances { get; set; } = [];
}

public sealed class WorkflowTransition
{
    public int Id { get; set; }
    public int WorkflowDefinitionId { get; set; }
    public WorkflowDefinition? Definition { get; set; }
    public int FromStepId { get; set; }
    public WorkflowStep? FromStep { get; set; }
    public int ToStepId { get; set; }
    public WorkflowStep? ToStep { get; set; }
    public required string Action { get; set; }
    public string? RequiredPermission { get; set; }
}

public sealed class WorkflowInstance
{
    public int Id { get; set; }
    public int? WorkflowDefinitionId { get; set; }
    public WorkflowDefinition? Definition { get; set; }
    public required string WorkflowKey { get; set; }
    public required string Module { get; set; }
    public required string EntityType { get; set; }
    public int? EntityId { get; set; }
    public int? CurrentStepId { get; set; }
    public WorkflowStep? CurrentStep { get; set; }
    public required string Title { get; set; }
    public required string Status { get; set; }
    public string? RequestedBy { get; set; }
    public string? AssignedTo { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public DateTimeOffset? DueAt { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
    public ICollection<WorkflowHistory> History { get; set; } = [];
}

public sealed class WorkflowHistory
{
    public int Id { get; set; }
    public int WorkflowInstanceId { get; set; }
    public WorkflowInstance? Instance { get; set; }
    public string? FromStatus { get; set; }
    public required string ToStatus { get; set; }
    public required string Action { get; set; }
    public string? Actor { get; set; }
    public string? Notes { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}
