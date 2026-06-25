namespace SchoolManagementSystem.Application.Dashboard;

public sealed record DashboardMetric(
    string Label,
    string Value,
    decimal Delta,
    string Tone);
