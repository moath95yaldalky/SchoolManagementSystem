namespace SchoolManagementSystem.Infrastructure.Authorization;

public static class RbacPolicies
{
    public const string EducationReaders = "education:read";
    public const string OperationsReaders = "operations:read";
    public const string AdmissionReaders = "admissions:read";
    public const string AdmissionWriters = "admissions:write";
    public const string StudentReaders = "students:read";
    public const string StudentWriters = "students:write";
    public const string AcademicReaders = "academic:read";
    public const string AcademicWriters = "academic:write";
    public const string AttendanceReaders = "attendance:read";
    public const string AttendanceWriters = "attendance:write";
    public const string ExaminationReaders = "examinations:read";
    public const string ExaminationWriters = "examinations:write";
    public const string FeeReaders = "fees:read";
    public const string FeeWriters = "fees:write";
    public const string StaffReaders = "staff:read";
    public const string StaffWriters = "staff:write";
    public const string LibraryReaders = "library:read";
    public const string LibraryWriters = "library:write";
    public const string AssetReaders = "assets:read";
    public const string AssetWriters = "assets:write";
    public const string AssignmentReaders = "assignments:read";
    public const string AssignmentWriters = "assignments:write";
    public const string ProcurementReaders = "procurement:read";
    public const string ProcurementWriters = "procurement:write";
    public const string TransportReaders = "transport:read";
    public const string TransportWriters = "transport:write";
    public const string CommunicationReaders = "communications:read";
    public const string CommunicationWriters = "communications:write";
    public const string NoticeReaders = "notices:read";
    public const string NoticeWriters = "notices:write";
    public const string ReportReaders = "reports:read";
    public const string StudentPortalReaders = "student-portal:read";
    public const string StudentChatReaders = "student-chat:read";
    public const string StudentChatWriters = "student-chat:write";
    public const string SettingsReaders = "settings:read";
    public const string SettingsWriters = "settings:write";
    public const string SystemAdministrators = "system:admin";
    public const string TelemetryReaders = "telemetry:read";
    public const string UserReaders = "users:read";
    public const string UserWriters = "users:write";
    public const string RoleReaders = "roles:read";
    public const string RoleWriters = "roles:write";
    public const string PermissionAssigners = "permissions:assign";
}
