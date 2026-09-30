namespace SchoolManagementSystem.Infrastructure.Caching;

internal static class SchoolCacheKeys
{
    public const string EducationReferenceData = "sms:reference:education:v1";
    public const string OperationsDashboard = "sms:dashboard:operations:v1";
    public const string WorkflowInstances = "sms:workflow:instances:v1";
    public const string UserAdminUsers = "sms:rbac:users:v1";
    public const string UserAdminRoles = "sms:rbac:roles:v1";
    public const string UserAdminPermissionCatalog = "sms:rbac:permission-catalog:v1";
    public const string ChatStudents = "sms:chat:students:v1";

    public static string StudentByUser(string normalizedEmail, string normalizedDisplayName)
    {
        return $"sms:chat:student-for-user:{normalizedEmail}:{normalizedDisplayName}";
    }

    public static string ChatPeers(int studentId)
    {
        return $"sms:chat:{studentId}:peers:v1";
    }

    public static string UnreadCount(int studentId)
    {
        return $"sms:chat:{studentId}:unread-count:v1";
    }

    public static string UnreadSummary(int studentId)
    {
        return $"sms:chat:{studentId}:unread-summary:v1";
    }

    public static string Attachment(int attachmentId)
    {
        return $"sms:chat:attachment:{attachmentId}:v1";
    }
}
