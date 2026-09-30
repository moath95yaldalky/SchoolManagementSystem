namespace SchoolManagementSystem.Domain.Constants;

public static class SchoolRoles
{
    public const string SuperAdmin = "Super Admin";
    public const string Admin = "Admin";
    public const string Administrator = "Administrator";
    public const string Registrar = "Registrar";
    public const string Teacher = "Teacher";
    public const string Student = "Student";
    public const string ParentGuardian = "Parent/Guardian";
    public const string Guardian = "Guardian";
    public const string Accountant = "Accountant";
    public const string Librarian = "Librarian";
    public const string TransportIncharge = "Transport Incharge";
    public const string Auditor = "Auditor";
    public const string ReadOnly = "Read-only";

    public static readonly string[] All =
    [
        SuperAdmin,
        Admin,
        Administrator,
        Registrar,
        Teacher,
        Student,
        ParentGuardian,
        Guardian,
        Accountant,
        Librarian,
        TransportIncharge,
        Auditor,
        ReadOnly
    ];
}
