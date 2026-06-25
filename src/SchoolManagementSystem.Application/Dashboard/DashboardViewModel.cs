namespace SchoolManagementSystem.Application.Dashboard;

public sealed record DashboardViewModel(
    IReadOnlyCollection<DashboardMetric> Metrics,
    IReadOnlyCollection<CourseLoadDto> CourseLoads,
    IReadOnlyCollection<string> Alerts);
