using Microsoft.EntityFrameworkCore;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Dashboard;
using SchoolManagementSystem.Application.Students;
using SchoolManagementSystem.Infrastructure.Persistence;

namespace SchoolManagementSystem.Infrastructure.Services;

public sealed class StudentQueryService(SchoolReadDbContext dbContext) : IStudentQueryService
{
    public async Task<IReadOnlyList<StudentDto>> SearchAsync(string? search, string? gradeLevel, CancellationToken cancellationToken)
    {
        if (!await HasSchoolDataTablesAsync(cancellationToken))
        {
            return [];
        }

        var query = dbContext.Students
            .AsNoTracking()
            .Include(student => student.Section)
                .ThenInclude(section => section!.Class)
                    .ThenInclude(schoolClass => schoolClass!.AcademicYear)
            .Include(student => student.Parents)
                .ThenInclude(link => link.Parent)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(student =>
                student.AdmissionNo.Contains(term) ||
                student.FirstName.Contains(term) ||
                student.LastName.Contains(term) ||
                (student.Email != null && student.Email.Contains(term)));
        }

        if (!string.IsNullOrWhiteSpace(gradeLevel))
        {
            var level = gradeLevel.Trim();
            query = query.Where(student => student.Section != null && student.Section.Class != null && student.Section.Class.Name == level);
        }

        var students = await query
            .OrderBy(student => student.LastName)
            .ThenBy(student => student.FirstName)
            .Take(100)
            .ToListAsync(cancellationToken);

        return students.Select(StudentMappings.ToDto).ToList();
    }

    public async Task<StudentDto?> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        if (!await HasSchoolDataTablesAsync(cancellationToken))
        {
            return null;
        }

        var student = await dbContext.Students
            .AsNoTracking()
            .Include(item => item.Section)
                .ThenInclude(section => section!.Class)
                    .ThenInclude(schoolClass => schoolClass!.AcademicYear)
            .Include(item => item.Parents)
                .ThenInclude(link => link.Parent)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken);

        return student is null ? null : StudentMappings.ToDto(student);
    }

    public async Task<DashboardViewModel> GetDashboardAsync(CancellationToken cancellationToken)
    {
        if (!await HasSchoolDataTablesAsync(cancellationToken))
        {
            return new DashboardViewModel(
                [
                    new DashboardMetric("Active Students", "0", 0m, "info"),
                    new DashboardMetric("Courses", "0", 0m, "success"),
                    new DashboardMetric("Staff", "0", 0m, "warning"),
                    new DashboardMetric("Enrollments", "0", 0m, "secondary")
                ],
                [],
                ["School ERD tables are not present in the database."]);
        }

        var activeStudents = await dbContext.Students.CountAsync(cancellationToken);
        var totalSubjects = await dbContext.Subjects.CountAsync(subject => subject.IsActive, cancellationToken);
        var teachers = await dbContext.Teachers.CountAsync(cancellationToken);
        var assignedStudents = await dbContext.Students.CountAsync(student => student.SectionId > 0, cancellationToken);

        var sectionLoads = await dbContext.Sections
            .AsNoTracking()
            .Include(section => section.Class)
            .Select(section => new
            {
                section.Id,
                section.Name,
                section.Capacity,
                ClassName = section.Class == null ? "Class" : section.Class.Name,
                Enrolled = section.Students.Count
            })
            .OrderByDescending(section => section.Enrolled)
            .Take(6)
            .ToListAsync(cancellationToken);

        var loads = sectionLoads
            .Select(section => new CourseLoadDto(
                $"{section.ClassName}-{section.Name}",
                $"{section.ClassName} / Section {section.Name}",
                section.Enrolled,
                section.Capacity))
            .ToList();

        var alerts = new List<string>();
        if (loads.Any(section => section.Capacity > 0 && section.Enrolled >= section.Capacity))
        {
            alerts.Add("Some sections are at capacity and need scheduling review.");
        }

        if (activeStudents == 0)
        {
            alerts.Add("No active students were found in the read model.");
        }

        return new DashboardViewModel(
            [
                new DashboardMetric("Active Students", activeStudents.ToString("N0"), 4.3m, "info"),
                new DashboardMetric("Courses", totalSubjects.ToString("N0"), 2.1m, "success"),
                new DashboardMetric("Staff", teachers.ToString("N0"), 1.4m, "warning"),
                new DashboardMetric("Enrollments", assignedStudents.ToString("N0"), 6.8m, "secondary")
            ],
            loads,
            alerts);
    }

    private async Task<bool> HasSchoolDataTablesAsync(CancellationToken cancellationToken)
    {
        var tableCount = await dbContext.Database.SqlQueryRaw<int>("""
            SELECT COUNT(*)::int AS "Value"
            FROM information_schema.tables
            WHERE table_schema = 'public'
              AND table_name IN (
                  'AcademicYear',
                  'Class',
                  'Section',
                  'Room',
                  'Subject',
                  'Teacher',
                  'Class_Subject',
                  'Teacher_Subject',
                  'Student',
                  'Parent',
                  'Student_Parent',
                  'Attendance',
                  'Exam',
                  'Marks',
                  'Fee_Type',
                  'Fee',
                  'Payment',
                  'Admission_Application',
                  'Transport_Route',
                  'Student_Transport',
                  'Communication_Message',
                  'Communication_Message_Recipient',
                  'Student_Chat_Message',
                  'Library_Book',
                  'Library_Loan',
                  'Notice_Event',
                  'Education_Activity',
                  'Role',
                  'User')
            """).SingleAsync(cancellationToken);

        return tableCount == 29;
    }
}
