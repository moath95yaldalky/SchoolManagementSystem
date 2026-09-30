namespace SchoolManagementSystem.Domain.Constants;

public static class SchoolPermissions
{
    public const string ClaimType = "permission";

    public const string SystemAdmin = "system.admin";
    public const string OperationsRead = "operations.read";
    public const string AdmissionsRead = "admissions.read";
    public const string AdmissionsWrite = "admissions.write";
    public const string StudentsRead = "students.read";
    public const string StudentsWrite = "students.write";
    public const string AcademicRead = "academic.read";
    public const string AcademicWrite = "academic.write";
    public const string AttendanceRead = "attendance.read";
    public const string AttendanceWrite = "attendance.write";
    public const string ExaminationsRead = "examinations.read";
    public const string ExaminationsWrite = "examinations.write";
    public const string FeesRead = "fees.read";
    public const string FeesWrite = "fees.write";
    public const string StaffRead = "staff.read";
    public const string StaffWrite = "staff.write";
    public const string LibraryRead = "library.read";
    public const string LibraryWrite = "library.write";
    public const string AssetsRead = "assets.read";
    public const string AssetsWrite = "assets.write";
    public const string AssignmentsRead = "assignments.read";
    public const string AssignmentsWrite = "assignments.write";
    public const string ProcurementRead = "procurement.read";
    public const string ProcurementWrite = "procurement.write";
    public const string TransportRead = "transport.read";
    public const string TransportWrite = "transport.write";
    public const string CommunicationsRead = "communications.read";
    public const string CommunicationsWrite = "communications.write";
    public const string NoticesRead = "notices.read";
    public const string NoticesWrite = "notices.write";
    public const string WorkflowsRead = "workflows.read";
    public const string WorkflowsWrite = "workflows.write";
    public const string WorkflowsApprove = "workflows.approve";
    public const string WorkflowsAssign = "workflows.assign";
    public const string ReportsRead = "reports.read";
    public const string StudentPortalRead = "student-portal.read";
    public const string StudentChatRead = "student-chat.read";
    public const string StudentChatWrite = "student-chat.write";
    public const string SettingsRead = "settings.read";
    public const string SettingsWrite = "settings.write";
    public const string TelemetryRead = "telemetry.read";
    public const string UsersRead = "users.read";
    public const string UsersWrite = "users.write";
    public const string RolesRead = "roles.read";
    public const string RolesWrite = "roles.write";
    public const string PermissionsAssign = "permissions.assign";

    public static readonly PermissionDefinition[] Catalog =
    [
        new(SystemAdmin, "System Administration", "Full platform administration access."),
        new(OperationsRead, "Operations Read", "View the school operations dashboard."),
        new(AdmissionsRead, "Admissions Read", "View admission applications."),
        new(AdmissionsWrite, "Admissions Write", "Create and update admission applications."),
        new(StudentsRead, "Students Read", "View student records and student directory data."),
        new(StudentsWrite, "Students Write", "Create, update, and link student records."),
        new(AcademicRead, "Academic Read", "View academic years, rooms, classes, sections, and subjects."),
        new(AcademicWrite, "Academic Write", "Manage academic years, rooms, classes, sections, and subjects."),
        new(AttendanceRead, "Attendance Read", "View attendance records."),
        new(AttendanceWrite, "Attendance Write", "Record and update attendance."),
        new(ExaminationsRead, "Examinations Read", "View exams, marks, and results."),
        new(ExaminationsWrite, "Examinations Write", "Create exams and record marks."),
        new(FeesRead, "Fees Read", "View fees, fee types, and payments."),
        new(FeesWrite, "Fees Write", "Create fees, record payments, and settle balances."),
        new(StaffRead, "Staff Read", "View staff and teacher assignments."),
        new(StaffWrite, "Staff Write", "Manage staff and teacher assignments."),
        new(LibraryRead, "Library Read", "View books and library loans."),
        new(LibraryWrite, "Library Write", "Manage books and library loans."),
        new(AssetsRead, "Assets Read", "View school asset inventory, assignments, and maintenance."),
        new(AssetsWrite, "Assets Write", "Create and manage school assets, assignments, and maintenance."),
        new(AssignmentsRead, "Assignments Read", "View homework assignments and student submissions."),
        new(AssignmentsWrite, "Assignments Write", "Create assignments and record student submissions."),
        new(ProcurementRead, "Procurement Read", "View vendors, procurement requests, purchase orders, and order items."),
        new(ProcurementWrite, "Procurement Write", "Create vendors, procurement requests, purchase orders, and order items."),
        new(TransportRead, "Transport Read", "View routes and transport assignments."),
        new(TransportWrite, "Transport Write", "Manage routes and transport assignments."),
        new(CommunicationsRead, "Communications Read", "View school communications."),
        new(CommunicationsWrite, "Communications Write", "Create and send school communications."),
        new(NoticesRead, "Notices Read", "View notices and events."),
        new(NoticesWrite, "Notices Write", "Create, publish, and archive notices and events."),
        new(WorkflowsRead, "Workflows Read", "View workflow definitions, queues, status, and history."),
        new(WorkflowsWrite, "Workflows Write", "Create workflow instances and move workflow status."),
        new(WorkflowsApprove, "Workflows Approve", "Approve or reject workflow steps that require approval."),
        new(WorkflowsAssign, "Workflows Assign", "Assign workflow instances to users or teams."),
        new(ReportsRead, "Reports Read", "View reports and analytics."),
        new(StudentPortalRead, "Student Portal Read", "Use the student-facing portal pages."),
        new(StudentChatRead, "Student Chat Read", "View student chat conversations and notifications."),
        new(StudentChatWrite, "Student Chat Write", "Send student chat messages and attachments."),
        new(SettingsRead, "Settings Read", "View application settings."),
        new(SettingsWrite, "Settings Write", "Update application settings."),
        new(TelemetryRead, "Telemetry Read", "View logs and telemetry events."),
        new(UsersRead, "Users Read", "View application users."),
        new(UsersWrite, "Users Write", "Create, update, and delete application users."),
        new(RolesRead, "Roles Read", "View roles and their permissions."),
        new(RolesWrite, "Roles Write", "Create, update, and delete roles."),
        new(PermissionsAssign, "Permissions Assign", "Assign permissions to roles.")
    ];

    public static readonly string[] All = Catalog.Select(permission => permission.Key).ToArray();
}

public sealed record PermissionDefinition(string Key, string Name, string Description);
