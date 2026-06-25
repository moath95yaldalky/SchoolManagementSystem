namespace SchoolManagementSystem.Application.Dashboard;

public sealed record CourseLoadDto(
    string CourseCode,
    string CourseName,
    int Enrolled,
    int Capacity);
