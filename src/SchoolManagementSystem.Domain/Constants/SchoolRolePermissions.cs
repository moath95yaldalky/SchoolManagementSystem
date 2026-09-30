namespace SchoolManagementSystem.Domain.Constants;

public static class SchoolRolePermissions
{
    private static readonly IReadOnlyDictionary<string, string[]> PermissionMap =
        new Dictionary<string, string[]>(StringComparer.OrdinalIgnoreCase)
        {
            [SchoolRoles.SuperAdmin] = SchoolPermissions.All,
            [SchoolRoles.Administrator] = SchoolPermissions.All,
            [SchoolRoles.Admin] = SchoolPermissions.All,
            [SchoolRoles.Registrar] =
            [
                SchoolPermissions.OperationsRead,
                SchoolPermissions.AdmissionsRead,
                SchoolPermissions.AdmissionsWrite,
                SchoolPermissions.StudentsRead,
                SchoolPermissions.StudentsWrite,
                SchoolPermissions.AcademicRead,
                SchoolPermissions.AcademicWrite,
                SchoolPermissions.AttendanceRead,
                SchoolPermissions.ExaminationsRead,
                SchoolPermissions.FeesRead,
                SchoolPermissions.AssetsRead,
                SchoolPermissions.AssignmentsRead,
                SchoolPermissions.AssignmentsWrite,
                SchoolPermissions.ProcurementRead,
                SchoolPermissions.CommunicationsRead,
                SchoolPermissions.CommunicationsWrite,
                SchoolPermissions.NoticesRead,
                SchoolPermissions.NoticesWrite,
                SchoolPermissions.WorkflowsRead,
                SchoolPermissions.WorkflowsWrite,
                SchoolPermissions.WorkflowsApprove,
                SchoolPermissions.WorkflowsAssign,
                SchoolPermissions.ReportsRead,
                SchoolPermissions.StudentChatRead,
                SchoolPermissions.StudentChatWrite
            ],
            [SchoolRoles.Teacher] =
            [
                SchoolPermissions.OperationsRead,
                SchoolPermissions.StudentsRead,
                SchoolPermissions.AcademicRead,
                SchoolPermissions.AttendanceRead,
                SchoolPermissions.AttendanceWrite,
                SchoolPermissions.ExaminationsRead,
                SchoolPermissions.ExaminationsWrite,
                SchoolPermissions.AssignmentsRead,
                SchoolPermissions.AssignmentsWrite,
                SchoolPermissions.CommunicationsRead,
                SchoolPermissions.NoticesRead,
                SchoolPermissions.WorkflowsRead,
                SchoolPermissions.WorkflowsWrite,
                SchoolPermissions.WorkflowsAssign,
                SchoolPermissions.ReportsRead,
                SchoolPermissions.StudentChatRead,
                SchoolPermissions.StudentChatWrite
            ],
            [SchoolRoles.Student] =
            [
                SchoolPermissions.StudentPortalRead,
                SchoolPermissions.StudentChatRead,
                SchoolPermissions.StudentChatWrite
            ],
            [SchoolRoles.ParentGuardian] =
            [
                SchoolPermissions.StudentPortalRead,
                SchoolPermissions.StudentChatRead,
                SchoolPermissions.StudentChatWrite
            ],
            [SchoolRoles.Guardian] =
            [
                SchoolPermissions.StudentPortalRead,
                SchoolPermissions.StudentChatRead,
                SchoolPermissions.StudentChatWrite
            ],
            [SchoolRoles.Accountant] =
            [
                SchoolPermissions.OperationsRead,
                SchoolPermissions.StudentsRead,
                SchoolPermissions.FeesRead,
                SchoolPermissions.FeesWrite,
                SchoolPermissions.ProcurementRead,
                SchoolPermissions.ProcurementWrite,
                SchoolPermissions.WorkflowsRead,
                SchoolPermissions.WorkflowsWrite,
                SchoolPermissions.WorkflowsApprove,
                SchoolPermissions.ReportsRead
            ],
            [SchoolRoles.Librarian] =
            [
                SchoolPermissions.OperationsRead,
                SchoolPermissions.StudentsRead,
                SchoolPermissions.LibraryRead,
                SchoolPermissions.LibraryWrite,
                SchoolPermissions.AssetsRead,
                SchoolPermissions.ProcurementRead,
                SchoolPermissions.WorkflowsRead,
                SchoolPermissions.WorkflowsWrite,
                SchoolPermissions.ReportsRead
            ],
            [SchoolRoles.TransportIncharge] =
            [
                SchoolPermissions.OperationsRead,
                SchoolPermissions.StudentsRead,
                SchoolPermissions.TransportRead,
                SchoolPermissions.TransportWrite,
                SchoolPermissions.AssetsRead,
                SchoolPermissions.ProcurementRead,
                SchoolPermissions.CommunicationsRead,
                SchoolPermissions.CommunicationsWrite,
                SchoolPermissions.WorkflowsRead,
                SchoolPermissions.WorkflowsWrite,
                SchoolPermissions.ReportsRead
            ],
            [SchoolRoles.Auditor] =
            [
                SchoolPermissions.OperationsRead,
                SchoolPermissions.AdmissionsRead,
                SchoolPermissions.StudentsRead,
                SchoolPermissions.AcademicRead,
                SchoolPermissions.AttendanceRead,
                SchoolPermissions.ExaminationsRead,
                SchoolPermissions.FeesRead,
                SchoolPermissions.StaffRead,
                SchoolPermissions.LibraryRead,
                SchoolPermissions.AssetsRead,
                SchoolPermissions.AssignmentsRead,
                SchoolPermissions.ProcurementRead,
                SchoolPermissions.TransportRead,
                SchoolPermissions.CommunicationsRead,
                SchoolPermissions.NoticesRead,
                SchoolPermissions.WorkflowsRead,
                SchoolPermissions.ReportsRead,
                SchoolPermissions.TelemetryRead,
                SchoolPermissions.UsersRead,
                SchoolPermissions.RolesRead
            ],
            [SchoolRoles.ReadOnly] =
            [
                SchoolPermissions.OperationsRead,
                SchoolPermissions.AdmissionsRead,
                SchoolPermissions.StudentsRead,
                SchoolPermissions.AcademicRead,
                SchoolPermissions.AttendanceRead,
                SchoolPermissions.ExaminationsRead,
                SchoolPermissions.FeesRead,
                SchoolPermissions.StaffRead,
                SchoolPermissions.LibraryRead,
                SchoolPermissions.AssetsRead,
                SchoolPermissions.AssignmentsRead,
                SchoolPermissions.ProcurementRead,
                SchoolPermissions.TransportRead,
                SchoolPermissions.CommunicationsRead,
                SchoolPermissions.NoticesRead,
                SchoolPermissions.WorkflowsRead,
                SchoolPermissions.ReportsRead,
                SchoolPermissions.StudentPortalRead,
                SchoolPermissions.StudentChatRead,
                SchoolPermissions.SettingsRead,
                SchoolPermissions.TelemetryRead,
                SchoolPermissions.UsersRead,
                SchoolPermissions.RolesRead
            ]
        };

    public static IReadOnlyDictionary<string, string[]> Map => PermissionMap;

    public static IReadOnlyCollection<string> ForRole(string role)
    {
        return PermissionMap.TryGetValue(role, out var permissions)
            ? permissions
            : Array.Empty<string>();
    }
}
