using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SchoolManagementSystem.Domain.Entities;
using SchoolManagementSystem.Infrastructure.Identity;

namespace SchoolManagementSystem.Infrastructure.Persistence;

public sealed class SchoolWriteDbContext(DbContextOptions<SchoolWriteDbContext> options)
    : IdentityDbContext<ApplicationUser, ApplicationRole, Guid>(options)
{
    public DbSet<AcademicYear> AcademicYears => Set<AcademicYear>();
    public DbSet<SchoolClass> Classes => Set<SchoolClass>();
    public DbSet<SchoolSection> Sections => Set<SchoolSection>();
    public DbSet<Room> Rooms => Set<Room>();
    public DbSet<Subject> Subjects => Set<Subject>();
    public DbSet<Teacher> Teachers => Set<Teacher>();
    public DbSet<ClassSubject> ClassSubjects => Set<ClassSubject>();
    public DbSet<TeacherSubject> TeacherSubjects => Set<TeacherSubject>();
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Parent> Parents => Set<Parent>();
    public DbSet<StudentParent> StudentParents => Set<StudentParent>();
    public DbSet<Attendance> Attendances => Set<Attendance>();
    public DbSet<Exam> Exams => Set<Exam>();
    public DbSet<Marks> Marks => Set<Marks>();
    public DbSet<FeeType> FeeTypes => Set<FeeType>();
    public DbSet<Fee> Fees => Set<Fee>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<AdmissionApplication> AdmissionApplications => Set<AdmissionApplication>();
    public DbSet<TransportRoute> TransportRoutes => Set<TransportRoute>();
    public DbSet<TransportVehicle> TransportVehicles => Set<TransportVehicle>();
    public DbSet<TransportDriver> TransportDrivers => Set<TransportDriver>();
    public DbSet<StudentTransportAssignment> StudentTransportAssignments => Set<StudentTransportAssignment>();
    public DbSet<CommunicationMessage> CommunicationMessages => Set<CommunicationMessage>();
    public DbSet<CommunicationMessageRecipient> CommunicationMessageRecipients => Set<CommunicationMessageRecipient>();
    public DbSet<StudentChatMessage> StudentChatMessages => Set<StudentChatMessage>();
    public DbSet<StudentChatAttachment> StudentChatAttachments => Set<StudentChatAttachment>();
    public DbSet<LibraryBook> LibraryBooks => Set<LibraryBook>();
    public DbSet<LibraryLoan> LibraryLoans => Set<LibraryLoan>();
    public DbSet<NoticeEvent> NoticeEvents => Set<NoticeEvent>();
    public DbSet<Assignment> Assignments => Set<Assignment>();
    public DbSet<AssignmentSubmission> AssignmentSubmissions => Set<AssignmentSubmission>();
    public DbSet<Asset> Assets => Set<Asset>();
    public DbSet<AssetCategory> AssetCategories => Set<AssetCategory>();
    public DbSet<AssetLocation> AssetLocations => Set<AssetLocation>();
    public DbSet<AssetAssignment> AssetAssignments => Set<AssetAssignment>();
    public DbSet<AssetMaintenance> AssetMaintenanceRecords => Set<AssetMaintenance>();
    public DbSet<AssetDocument> AssetDocuments => Set<AssetDocument>();
    public DbSet<ProcurementVendor> ProcurementVendors => Set<ProcurementVendor>();
    public DbSet<ProcurementRequest> ProcurementRequests => Set<ProcurementRequest>();
    public DbSet<PurchaseOrder> PurchaseOrders => Set<PurchaseOrder>();
    public DbSet<PurchaseOrderItem> PurchaseOrderItems => Set<PurchaseOrderItem>();
    public DbSet<EducationActivity> EducationActivities => Set<EducationActivity>();
    public DbSet<WorkflowDefinition> WorkflowDefinitions => Set<WorkflowDefinition>();
    public DbSet<WorkflowStep> WorkflowSteps => Set<WorkflowStep>();
    public DbSet<WorkflowTransition> WorkflowTransitions => Set<WorkflowTransition>();
    public DbSet<WorkflowInstance> WorkflowInstances => Set<WorkflowInstance>();
    public DbSet<WorkflowHistory> WorkflowHistory => Set<WorkflowHistory>();
    public DbSet<EducationRole> EducationRoles => Set<EducationRole>();
    public DbSet<EducationUser> EducationUsers => Set<EducationUser>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        ConfigureSchoolModel(builder);
    }

    internal static void ConfigureSchoolModel(ModelBuilder builder)
    {
        builder.Entity<AcademicYear>(entity =>
        {
            entity.ToTable("AcademicYear");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Name).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.StartDate).HasColumnName("start_date").IsRequired();
            entity.Property(item => item.EndDate).HasColumnName("end_date").IsRequired();
            entity.Property(item => item.IsCurrent).HasColumnName("is_current").IsRequired();
        });

        builder.Entity<Room>(entity =>
        {
            entity.ToTable("Room");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.RoomNumber).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.RoomNumber).HasColumnName("room_number").HasMaxLength(50).IsRequired();
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(120).IsRequired();
            entity.Property(item => item.Location).HasColumnName("location").HasMaxLength(200);
            entity.Property(item => item.Capacity).HasColumnName("capacity").IsRequired();
        });

        builder.Entity<SchoolClass>(entity =>
        {
            entity.ToTable("Class");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.AcademicYearId, item.Name }).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.Description).HasColumnName("description").HasMaxLength(500);
            entity.Property(item => item.AcademicYearId).HasColumnName("academic_year_id").IsRequired();
            entity.HasOne(item => item.AcademicYear)
                .WithMany(item => item.Classes)
                .HasForeignKey(item => item.AcademicYearId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<SchoolSection>(entity =>
        {
            entity.ToTable("Section");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.ClassId, item.Name }).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.ClassId).HasColumnName("class_id").IsRequired();
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.Capacity).HasColumnName("capacity").IsRequired();
            entity.Property(item => item.RoomId).HasColumnName("room_id").IsRequired();
            entity.HasOne(item => item.Class)
                .WithMany(item => item.Sections)
                .HasForeignKey(item => item.ClassId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(item => item.Room)
                .WithMany(item => item.Sections)
                .HasForeignKey(item => item.RoomId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Subject>(entity =>
        {
            entity.ToTable("Subject");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Code).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(150).IsRequired();
            entity.Property(item => item.Code).HasColumnName("code").HasMaxLength(50).IsRequired();
            entity.Property(item => item.Description).HasColumnName("description").HasMaxLength(500);
            entity.Property(item => item.IsActive).HasColumnName("is_active").IsRequired();
        });

        builder.Entity<Teacher>(entity =>
        {
            entity.ToTable("Teacher");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.EmployeeNo).IsUnique();
            entity.HasIndex(item => item.Email).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.EmployeeNo).HasColumnName("employee_no").HasMaxLength(50).IsRequired();
            entity.Property(item => item.FirstName).HasColumnName("first_name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.LastName).HasColumnName("last_name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.Email).HasColumnName("email").HasMaxLength(256);
            entity.Property(item => item.Phone).HasColumnName("phone").HasMaxLength(50);
            entity.Property(item => item.Qualification).HasColumnName("qualification").HasMaxLength(200);
        });

        builder.Entity<ClassSubject>(entity =>
        {
            entity.ToTable("Class_Subject");
            entity.HasKey(item => new { item.ClassId, item.SubjectId, item.AcademicYearId });
            entity.Property(item => item.ClassId).HasColumnName("class_id");
            entity.Property(item => item.SubjectId).HasColumnName("subject_id");
            entity.Property(item => item.AcademicYearId).HasColumnName("academic_year_id");
            entity.HasOne(item => item.Class)
                .WithMany(item => item.Subjects)
                .HasForeignKey(item => item.ClassId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.Subject)
                .WithMany(item => item.Classes)
                .HasForeignKey(item => item.SubjectId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.AcademicYear)
                .WithMany()
                .HasForeignKey(item => item.AcademicYearId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<TeacherSubject>(entity =>
        {
            entity.ToTable("Teacher_Subject");
            entity.HasKey(item => new { item.TeacherId, item.SubjectId, item.AcademicYearId });
            entity.Property(item => item.TeacherId).HasColumnName("teacher_id");
            entity.Property(item => item.SubjectId).HasColumnName("subject_id");
            entity.Property(item => item.AcademicYearId).HasColumnName("academic_year_id");
            entity.HasOne(item => item.Teacher)
                .WithMany(item => item.Subjects)
                .HasForeignKey(item => item.TeacherId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.Subject)
                .WithMany(item => item.Teachers)
                .HasForeignKey(item => item.SubjectId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.AcademicYear)
                .WithMany()
                .HasForeignKey(item => item.AcademicYearId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Student>(entity =>
        {
            entity.ToTable("Student");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.AdmissionNo).IsUnique();
            entity.HasIndex(item => item.Email).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.AdmissionNo).HasColumnName("admission_no").HasMaxLength(50).IsRequired();
            entity.Property(item => item.SectionId).HasColumnName("section_id").IsRequired();
            entity.Property(item => item.FirstName).HasColumnName("first_name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.LastName).HasColumnName("last_name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.Dob).HasColumnName("dob");
            entity.Property(item => item.Gender).HasColumnName("gender").HasMaxLength(20);
            entity.Property(item => item.Email).HasColumnName("email").HasMaxLength(256);
            entity.Property(item => item.Phone).HasColumnName("phone").HasMaxLength(50);
            entity.HasOne(item => item.Section)
                .WithMany(item => item.Students)
                .HasForeignKey(item => item.SectionId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Parent>(entity =>
        {
            entity.ToTable("Parent");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Email);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.FirstName).HasColumnName("first_name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.LastName).HasColumnName("last_name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.Email).HasColumnName("email").HasMaxLength(256);
            entity.Property(item => item.Phone).HasColumnName("phone").HasMaxLength(50);
            entity.Property(item => item.Address).HasColumnName("address").HasMaxLength(500);
        });

        builder.Entity<StudentParent>(entity =>
        {
            entity.ToTable("Student_Parent");
            entity.HasKey(item => new { item.StudentId, item.ParentId });
            entity.Property(item => item.StudentId).HasColumnName("student_id");
            entity.Property(item => item.ParentId).HasColumnName("parent_id");
            entity.Property(item => item.Relationship).HasColumnName("relationship").HasMaxLength(50).IsRequired();
            entity.HasOne(item => item.Student)
                .WithMany(item => item.Parents)
                .HasForeignKey(item => item.StudentId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.Parent)
                .WithMany(item => item.Students)
                .HasForeignKey(item => item.ParentId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Attendance>(entity =>
        {
            entity.ToTable("Attendance");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.StudentId, item.Date }).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.StudentId).HasColumnName("student_id").IsRequired();
            entity.Property(item => item.Date).HasColumnName("date").IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
            entity.Property(item => item.Remarks).HasColumnName("remarks").HasMaxLength(500);
            entity.HasOne(item => item.Student)
                .WithMany(item => item.Attendances)
                .HasForeignKey(item => item.StudentId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Exam>(entity =>
        {
            entity.ToTable("Exam");
            entity.HasKey(item => item.Id);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(150).IsRequired();
            entity.Property(item => item.ClassId).HasColumnName("class_id").IsRequired();
            entity.Property(item => item.ExamDate).HasColumnName("exam_date").IsRequired();
            entity.Property(item => item.TotalMarks).HasColumnName("total_marks").HasPrecision(10, 2).IsRequired();
            entity.HasOne(item => item.Class)
                .WithMany(item => item.Exams)
                .HasForeignKey(item => item.ClassId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Marks>(entity =>
        {
            entity.ToTable("Marks");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.StudentId, item.ExamId }).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.StudentId).HasColumnName("student_id").IsRequired();
            entity.Property(item => item.ExamId).HasColumnName("exam_id").IsRequired();
            entity.Property(item => item.ObtainedMarks).HasColumnName("obtained_marks").HasPrecision(10, 2).IsRequired();
            entity.Property(item => item.Grade).HasColumnName("grade").HasMaxLength(20);
            entity.HasOne(item => item.Student)
                .WithMany(item => item.Marks)
                .HasForeignKey(item => item.StudentId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.Exam)
                .WithMany(item => item.Marks)
                .HasForeignKey(item => item.ExamId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<FeeType>(entity =>
        {
            entity.ToTable("Fee_Type");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Name).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.Description).HasColumnName("description").HasMaxLength(500);
        });

        builder.Entity<Fee>(entity =>
        {
            entity.ToTable("Fee");
            entity.HasKey(item => item.Id);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.StudentId).HasColumnName("student_id").IsRequired();
            entity.Property(item => item.FeeTypeId).HasColumnName("fee_type_id").IsRequired();
            entity.Property(item => item.Amount).HasColumnName("amount").HasPrecision(18, 2).IsRequired();
            entity.Property(item => item.DueDate).HasColumnName("due_date").IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
            entity.HasOne(item => item.Student)
                .WithMany(item => item.Fees)
                .HasForeignKey(item => item.StudentId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.FeeType)
                .WithMany(item => item.Fees)
                .HasForeignKey(item => item.FeeTypeId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<Payment>(entity =>
        {
            entity.ToTable("Payment");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.TransactionId).IsUnique();
            entity.HasIndex(item => item.ReceiptNo).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.FeeId).HasColumnName("fee_id").IsRequired();
            entity.Property(item => item.Amount).HasColumnName("amount").HasPrecision(18, 2).IsRequired();
            entity.Property(item => item.PaymentDate).HasColumnName("payment_date").IsRequired();
            entity.Property(item => item.Mode).HasColumnName("mode").HasMaxLength(50).IsRequired();
            entity.Property(item => item.TransactionId).HasColumnName("transaction_id").HasMaxLength(100);
            entity.Property(item => item.ReceiptNo).HasColumnName("receipt_no").HasMaxLength(100);
            entity.HasOne(item => item.Fee)
                .WithMany(item => item.Payments)
                .HasForeignKey(item => item.FeeId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<AdmissionApplication>(entity =>
        {
            entity.ToTable("Admission_Application");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.ApplicationNo).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.ApplicationNo).HasColumnName("application_no").HasMaxLength(50).IsRequired();
            entity.Property(item => item.ApplicantName).HasColumnName("applicant_name").HasMaxLength(150).IsRequired();
            entity.Property(item => item.GuardianName).HasColumnName("guardian_name").HasMaxLength(150);
            entity.Property(item => item.Email).HasColumnName("email").HasMaxLength(256);
            entity.Property(item => item.Phone).HasColumnName("phone").HasMaxLength(50);
            entity.Property(item => item.AppliedClassId).HasColumnName("applied_class_id").IsRequired();
            entity.Property(item => item.ApplicationDate).HasColumnName("application_date").IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
            entity.Property(item => item.Notes).HasColumnName("notes").HasMaxLength(500);
            entity.HasOne(item => item.AppliedClass)
                .WithMany()
                .HasForeignKey(item => item.AppliedClassId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<TransportVehicle>(entity =>
        {
            entity.ToTable("Transport_Vehicle");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.VehicleNo).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.VehicleNo).HasColumnName("vehicle_no").HasMaxLength(50).IsRequired();
            entity.Property(item => item.PlateNo).HasColumnName("plate_no").HasMaxLength(50);
            entity.Property(item => item.Model).HasColumnName("model").HasMaxLength(100);
            entity.Property(item => item.Capacity).HasColumnName("capacity").IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
        });

        builder.Entity<TransportDriver>(entity =>
        {
            entity.ToTable("Transport_Driver");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.FullName);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.FullName).HasColumnName("full_name").HasMaxLength(150).IsRequired();
            entity.Property(item => item.Phone).HasColumnName("phone").HasMaxLength(50);
            entity.Property(item => item.LicenseNo).HasColumnName("license_no").HasMaxLength(80);
            entity.Property(item => item.LicenseExpiry).HasColumnName("license_expiry");
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
        });

        builder.Entity<TransportRoute>(entity =>
        {
            entity.ToTable("Transport_Route");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.RouteCode).IsUnique();
            entity.HasIndex(item => item.VehicleId);
            entity.HasIndex(item => item.DriverId);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.RouteCode).HasColumnName("route_code").HasMaxLength(50).IsRequired();
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(150).IsRequired();
            entity.Property(item => item.VehicleId).HasColumnName("vehicle_id");
            entity.Property(item => item.VehicleNo).HasColumnName("vehicle_no").HasMaxLength(50);
            entity.Property(item => item.DriverId).HasColumnName("driver_id");
            entity.Property(item => item.DriverName).HasColumnName("driver_name").HasMaxLength(150);
            entity.Property(item => item.DriverPhone).HasColumnName("driver_phone").HasMaxLength(50);
            entity.Property(item => item.Capacity).HasColumnName("capacity").IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
            entity.HasOne(item => item.Vehicle)
                .WithMany(item => item.Routes)
                .HasForeignKey(item => item.VehicleId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.Driver)
                .WithMany(item => item.Routes)
                .HasForeignKey(item => item.DriverId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<StudentTransportAssignment>(entity =>
        {
            entity.ToTable("Student_Transport");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.StudentId, item.TransportRouteId }).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.StudentId).HasColumnName("student_id").IsRequired();
            entity.Property(item => item.TransportRouteId).HasColumnName("transport_route_id").IsRequired();
            entity.Property(item => item.PickupPoint).HasColumnName("pickup_point").HasMaxLength(200).IsRequired();
            entity.Property(item => item.DropoffPoint).HasColumnName("dropoff_point").HasMaxLength(200);
            entity.Property(item => item.FeeAmount).HasColumnName("fee_amount").HasPrecision(18, 2).IsRequired();
            entity.Property(item => item.StartDate).HasColumnName("start_date").IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
            entity.HasOne(item => item.Student)
                .WithMany(item => item.TransportAssignments)
                .HasForeignKey(item => item.StudentId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.TransportRoute)
                .WithMany(item => item.StudentAssignments)
                .HasForeignKey(item => item.TransportRouteId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<CommunicationMessage>(entity =>
        {
            entity.ToTable("Communication_Message");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.CreatedByUserId);
            entity.HasIndex(item => item.ClassId);
            entity.HasIndex(item => item.SectionId);
            entity.HasIndex(item => item.TransportRouteId);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.CreatedByUserId).HasColumnName("created_by_user_id");
            entity.Property(item => item.ClassId).HasColumnName("class_id");
            entity.Property(item => item.SectionId).HasColumnName("section_id");
            entity.Property(item => item.TransportRouteId).HasColumnName("transport_route_id");
            entity.Property(item => item.Channel).HasColumnName("channel").HasMaxLength(30).IsRequired();
            entity.Property(item => item.Audience).HasColumnName("audience").HasMaxLength(100).IsRequired();
            entity.Property(item => item.Subject).HasColumnName("subject").HasMaxLength(200).IsRequired();
            entity.Property(item => item.Body).HasColumnName("body").HasMaxLength(2000).IsRequired();
            entity.Property(item => item.RecipientCount).HasColumnName("recipient_count").IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
            entity.Property(item => item.ScheduledAt).HasColumnName("scheduled_at").HasPrecision(0).IsRequired();
            entity.Property(item => item.SentAt).HasColumnName("sent_at").HasPrecision(0);
            entity.HasOne(item => item.CreatedByUser)
                .WithMany(item => item.CreatedCommunicationMessages)
                .HasForeignKey(item => item.CreatedByUserId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.Class)
                .WithMany(item => item.CommunicationMessages)
                .HasForeignKey(item => item.ClassId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.Section)
                .WithMany(item => item.CommunicationMessages)
                .HasForeignKey(item => item.SectionId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.TransportRoute)
                .WithMany(item => item.CommunicationMessages)
                .HasForeignKey(item => item.TransportRouteId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<CommunicationMessageRecipient>(entity =>
        {
            entity.ToTable("Communication_Message_Recipient");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.CommunicationMessageId);
            entity.HasIndex(item => item.StudentId);
            entity.HasIndex(item => item.ParentId);
            entity.HasIndex(item => item.TeacherId);
            entity.HasIndex(item => item.UserId);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.CommunicationMessageId).HasColumnName("communication_message_id").IsRequired();
            entity.Property(item => item.StudentId).HasColumnName("student_id");
            entity.Property(item => item.ParentId).HasColumnName("parent_id");
            entity.Property(item => item.TeacherId).HasColumnName("teacher_id");
            entity.Property(item => item.UserId).HasColumnName("user_id");
            entity.Property(item => item.RecipientName).HasColumnName("recipient_name").HasMaxLength(150);
            entity.Property(item => item.RecipientEmail).HasColumnName("recipient_email").HasMaxLength(256);
            entity.Property(item => item.RecipientPhone).HasColumnName("recipient_phone").HasMaxLength(50);
            entity.Property(item => item.DeliveryStatus).HasColumnName("delivery_status").HasMaxLength(30).IsRequired();
            entity.Property(item => item.DeliveredAt).HasColumnName("delivered_at").HasPrecision(0);
            entity.HasOne(item => item.CommunicationMessage)
                .WithMany(item => item.Recipients)
                .HasForeignKey(item => item.CommunicationMessageId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.Student)
                .WithMany(item => item.CommunicationRecipients)
                .HasForeignKey(item => item.StudentId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.Parent)
                .WithMany(item => item.CommunicationRecipients)
                .HasForeignKey(item => item.ParentId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.Teacher)
                .WithMany(item => item.CommunicationRecipients)
                .HasForeignKey(item => item.TeacherId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.User)
                .WithMany(item => item.CommunicationRecipients)
                .HasForeignKey(item => item.UserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<StudentChatMessage>(entity =>
        {
            entity.ToTable("Student_Chat_Message");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.SenderStudentId, item.RecipientStudentId, item.SentAt });
            entity.HasIndex(item => new { item.RecipientStudentId, item.ReadAt });
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.SenderStudentId).HasColumnName("sender_student_id").IsRequired();
            entity.Property(item => item.RecipientStudentId).HasColumnName("recipient_student_id").IsRequired();
            entity.Property(item => item.Body).HasColumnName("body").HasMaxLength(2000).IsRequired();
            entity.Property(item => item.SentAt).HasColumnName("sent_at").HasPrecision(0).IsRequired();
            entity.Property(item => item.ReadAt).HasColumnName("read_at").HasPrecision(0);
            entity.HasOne(item => item.SenderStudent)
                .WithMany(item => item.SentChatMessages)
                .HasForeignKey(item => item.SenderStudentId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(item => item.RecipientStudent)
                .WithMany(item => item.ReceivedChatMessages)
                .HasForeignKey(item => item.RecipientStudentId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<StudentChatAttachment>(entity =>
        {
            entity.ToTable("Student_Chat_Attachment");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.MessageId);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.MessageId).HasColumnName("message_id").IsRequired();
            entity.Property(item => item.FileName).HasColumnName("file_name").HasMaxLength(255).IsRequired();
            entity.Property(item => item.ContentType).HasColumnName("content_type").HasMaxLength(120).IsRequired();
            entity.Property(item => item.Size).HasColumnName("size").IsRequired();
            entity.Property(item => item.Content).HasColumnName("content").IsRequired();
            entity.Property(item => item.CreatedAt).HasColumnName("created_at").HasPrecision(0).IsRequired();
            entity.HasOne(item => item.Message)
                .WithMany(item => item.Attachments)
                .HasForeignKey(item => item.MessageId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<LibraryBook>(entity =>
        {
            entity.ToTable("Library_Book");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Isbn).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Isbn).HasColumnName("isbn").HasMaxLength(50).IsRequired();
            entity.Property(item => item.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            entity.Property(item => item.Author).HasColumnName("author").HasMaxLength(150);
            entity.Property(item => item.Category).HasColumnName("category").HasMaxLength(100);
            entity.Property(item => item.CopiesTotal).HasColumnName("copies_total").IsRequired();
            entity.Property(item => item.CopiesAvailable).HasColumnName("copies_available").IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
        });

        builder.Entity<LibraryLoan>(entity =>
        {
            entity.ToTable("Library_Loan");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.BookId, item.StudentId, item.IssueDate });
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.BookId).HasColumnName("book_id").IsRequired();
            entity.Property(item => item.StudentId).HasColumnName("student_id").IsRequired();
            entity.Property(item => item.IssueDate).HasColumnName("issue_date").IsRequired();
            entity.Property(item => item.DueDate).HasColumnName("due_date").IsRequired();
            entity.Property(item => item.ReturnDate).HasColumnName("return_date");
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
            entity.HasOne(item => item.Book)
                .WithMany(item => item.Loans)
                .HasForeignKey(item => item.BookId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(item => item.Student)
                .WithMany()
                .HasForeignKey(item => item.StudentId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<NoticeEvent>(entity =>
        {
            entity.ToTable("Notice_Event");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.StartDate);
            entity.HasIndex(item => item.CreatedByUserId);
            entity.HasIndex(item => item.ClassId);
            entity.HasIndex(item => item.SectionId);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.CreatedByUserId).HasColumnName("created_by_user_id");
            entity.Property(item => item.ClassId).HasColumnName("class_id");
            entity.Property(item => item.SectionId).HasColumnName("section_id");
            entity.Property(item => item.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            entity.Property(item => item.Category).HasColumnName("category").HasMaxLength(80).IsRequired();
            entity.Property(item => item.Audience).HasColumnName("audience").HasMaxLength(100).IsRequired();
            entity.Property(item => item.StartDate).HasColumnName("start_date").IsRequired();
            entity.Property(item => item.EndDate).HasColumnName("end_date").IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
            entity.Property(item => item.Description).HasColumnName("description").HasMaxLength(1000);
            entity.HasOne(item => item.CreatedByUser)
                .WithMany(item => item.CreatedNoticeEvents)
                .HasForeignKey(item => item.CreatedByUserId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.Class)
                .WithMany(item => item.NoticeEvents)
                .HasForeignKey(item => item.ClassId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.Section)
                .WithMany(item => item.NoticeEvents)
                .HasForeignKey(item => item.SectionId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<Assignment>(entity =>
        {
            entity.ToTable("Assignment");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.AssignmentNo).IsUnique();
            entity.HasIndex(item => item.ClassId);
            entity.HasIndex(item => item.SectionId);
            entity.HasIndex(item => item.SubjectId);
            entity.HasIndex(item => item.TeacherId);
            entity.HasIndex(item => item.DueDate);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.AssignmentNo).HasColumnName("assignment_no").HasMaxLength(50).IsRequired();
            entity.Property(item => item.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            entity.Property(item => item.Description).HasColumnName("description").HasMaxLength(2000);
            entity.Property(item => item.ClassId).HasColumnName("class_id").IsRequired();
            entity.Property(item => item.SectionId).HasColumnName("section_id");
            entity.Property(item => item.SubjectId).HasColumnName("subject_id").IsRequired();
            entity.Property(item => item.TeacherId).HasColumnName("teacher_id");
            entity.Property(item => item.AssignedDate).HasColumnName("assigned_date").IsRequired();
            entity.Property(item => item.DueDate).HasColumnName("due_date").IsRequired();
            entity.Property(item => item.TotalMarks).HasColumnName("total_marks").HasPrecision(10, 2).IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(40).IsRequired();
            entity.HasOne(item => item.Class)
                .WithMany(item => item.Assignments)
                .HasForeignKey(item => item.ClassId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(item => item.Section)
                .WithMany(item => item.Assignments)
                .HasForeignKey(item => item.SectionId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.Subject)
                .WithMany(item => item.Assignments)
                .HasForeignKey(item => item.SubjectId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(item => item.Teacher)
                .WithMany(item => item.Assignments)
                .HasForeignKey(item => item.TeacherId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<AssignmentSubmission>(entity =>
        {
            entity.ToTable("Assignment_Submission");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.AssignmentId, item.StudentId }).IsUnique();
            entity.HasIndex(item => item.Status);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.AssignmentId).HasColumnName("assignment_id").IsRequired();
            entity.Property(item => item.StudentId).HasColumnName("student_id").IsRequired();
            entity.Property(item => item.SubmittedAt).HasColumnName("submitted_at").HasPrecision(0);
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(40).IsRequired();
            entity.Property(item => item.ObtainedMarks).HasColumnName("obtained_marks").HasPrecision(10, 2);
            entity.Property(item => item.Feedback).HasColumnName("feedback").HasMaxLength(1000);
            entity.HasOne(item => item.Assignment)
                .WithMany(item => item.Submissions)
                .HasForeignKey(item => item.AssignmentId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.Student)
                .WithMany(item => item.AssignmentSubmissions)
                .HasForeignKey(item => item.StudentId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<AssetCategory>(entity =>
        {
            entity.ToTable("Asset_Category");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Name).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.Description).HasColumnName("description").HasMaxLength(500);
            entity.Property(item => item.DepreciationRate).HasColumnName("depreciation_rate").HasPrecision(6, 2).IsRequired();
            entity.Property(item => item.MaintenanceCycleDays).HasColumnName("maintenance_cycle").IsRequired();
        });

        builder.Entity<AssetLocation>(entity =>
        {
            entity.ToTable("Asset_Location");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Name).IsUnique();
            entity.HasIndex(item => item.ResponsiblePersonId);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(150).IsRequired();
            entity.Property(item => item.LocationType).HasColumnName("location_type").HasMaxLength(80).IsRequired();
            entity.Property(item => item.Building).HasColumnName("building").HasMaxLength(100);
            entity.Property(item => item.Floor).HasColumnName("floor").HasMaxLength(50);
            entity.Property(item => item.RoomNumber).HasColumnName("room_number").HasMaxLength(50);
            entity.Property(item => item.ResponsiblePersonId).HasColumnName("responsible_person_id");
            entity.Property(item => item.ResponsiblePerson).HasColumnName("responsible_person").HasMaxLength(150);
            entity.HasOne(item => item.ResponsiblePersonUser)
                .WithMany()
                .HasForeignKey(item => item.ResponsiblePersonId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<Asset>(entity =>
        {
            entity.ToTable("Asset");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.AssetCode).IsUnique();
            entity.HasIndex(item => item.Status);
            entity.HasIndex(item => item.CategoryId);
            entity.HasIndex(item => item.LocationId);
            entity.HasIndex(item => item.NextMaintenanceDate);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.AssetCode).HasColumnName("asset_code").HasMaxLength(50).IsRequired();
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(150).IsRequired();
            entity.Property(item => item.CategoryId).HasColumnName("category_id");
            entity.Property(item => item.Category).HasColumnName("category").HasMaxLength(100).IsRequired();
            entity.Property(item => item.Brand).HasColumnName("brand").HasMaxLength(100);
            entity.Property(item => item.Model).HasColumnName("model").HasMaxLength(100);
            entity.Property(item => item.SerialNumber).HasColumnName("serial_number").HasMaxLength(100);
            entity.Property(item => item.LocationId).HasColumnName("location_id");
            entity.Property(item => item.Location).HasColumnName("location").HasMaxLength(150).IsRequired();
            entity.Property(item => item.AssignedTo).HasColumnName("assigned_to").HasMaxLength(150);
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(40).IsRequired();
            entity.Property(item => item.Condition).HasColumnName("condition").HasMaxLength(40).IsRequired();
            entity.Property(item => item.PurchaseDate).HasColumnName("purchase_date").IsRequired();
            entity.Property(item => item.PurchaseCost).HasColumnName("purchase_cost").HasPrecision(18, 2).IsRequired();
            entity.Property(item => item.CurrentValue).HasColumnName("current_value").HasPrecision(18, 2).IsRequired();
            entity.Property(item => item.WarrantyExpiry).HasColumnName("warranty_expiry");
            entity.Property(item => item.NextMaintenanceDate).HasColumnName("next_maintenance_date");
            entity.Property(item => item.Supplier).HasColumnName("supplier").HasMaxLength(150);
            entity.Property(item => item.Notes).HasColumnName("notes").HasMaxLength(1000);
            entity.HasOne(item => item.CategoryRecord)
                .WithMany(item => item.Assets)
                .HasForeignKey(item => item.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(item => item.LocationRecord)
                .WithMany(item => item.Assets)
                .HasForeignKey(item => item.LocationId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<AssetAssignment>(entity =>
        {
            entity.ToTable("Asset_Assignment");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.AssetId);
            entity.HasIndex(item => new { item.AssigneeType, item.AssignedToId });
            entity.HasIndex(item => item.LocationId);
            entity.HasIndex(item => item.ReturnedAt);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.AssetId).HasColumnName("asset_id").IsRequired();
            entity.Property(item => item.AssigneeType).HasColumnName("assigned_to_type").HasMaxLength(80).IsRequired();
            entity.Property(item => item.AssignedToId).HasColumnName("assigned_to_id");
            entity.Property(item => item.AssignedTo).HasColumnName("assigned_to").HasMaxLength(150).IsRequired();
            entity.Property(item => item.LocationId).HasColumnName("location_id");
            entity.Property(item => item.AssignedBy).HasColumnName("assigned_by").HasMaxLength(150);
            entity.Property(item => item.AssignedAt).HasColumnName("assigned_at").HasPrecision(0).IsRequired();
            entity.Property(item => item.ExpectedReturnAt).HasColumnName("expected_return_at").HasPrecision(0);
            entity.Property(item => item.ReturnedAt).HasColumnName("returned_at").HasPrecision(0);
            entity.Property(item => item.ReturnCondition).HasColumnName("return_condition").HasMaxLength(80);
            entity.HasOne(item => item.Asset)
                .WithMany(item => item.Assignments)
                .HasForeignKey(item => item.AssetId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.Location)
                .WithMany(item => item.Assignments)
                .HasForeignKey(item => item.LocationId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<AssetMaintenance>(entity =>
        {
            entity.ToTable("Asset_Maintenance");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.AssetId);
            entity.HasIndex(item => item.Status);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.AssetId).HasColumnName("asset_id").IsRequired();
            entity.Property(item => item.IssueTitle).HasColumnName("issue_title").HasMaxLength(150).IsRequired();
            entity.Property(item => item.IssueDescription).HasColumnName("issue_description").HasMaxLength(1000);
            entity.Property(item => item.Priority).HasColumnName("priority").HasMaxLength(30).IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(40).IsRequired();
            entity.Property(item => item.ReportedAt).HasColumnName("reported_at").HasPrecision(0).IsRequired();
            entity.Property(item => item.StartedAt).HasColumnName("started_at").HasPrecision(0);
            entity.Property(item => item.CompletedAt).HasColumnName("completed_at").HasPrecision(0);
            entity.Property(item => item.ActualCost).HasColumnName("actual_cost").HasPrecision(18, 2);
            entity.HasOne(item => item.Asset)
                .WithMany(item => item.MaintenanceRecords)
                .HasForeignKey(item => item.AssetId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<AssetDocument>(entity =>
        {
            entity.ToTable("Asset_Document");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.AssetId);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.AssetId).HasColumnName("asset_id").IsRequired();
            entity.Property(item => item.DocumentType).HasColumnName("document_type").HasMaxLength(80).IsRequired();
            entity.Property(item => item.FileName).HasColumnName("file_name").HasMaxLength(255).IsRequired();
            entity.Property(item => item.FileUrl).HasColumnName("file_url").HasMaxLength(500);
            entity.Property(item => item.UploadedBy).HasColumnName("uploaded_by").HasMaxLength(150);
            entity.Property(item => item.UploadedAt).HasColumnName("uploaded_at").HasPrecision(0).IsRequired();
            entity.HasOne(item => item.Asset)
                .WithMany(item => item.Documents)
                .HasForeignKey(item => item.AssetId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<ProcurementVendor>(entity =>
        {
            entity.ToTable("Procurement_Vendor");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Name).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(150).IsRequired();
            entity.Property(item => item.ContactPerson).HasColumnName("contact_person").HasMaxLength(150);
            entity.Property(item => item.Email).HasColumnName("email").HasMaxLength(256);
            entity.Property(item => item.Phone).HasColumnName("phone").HasMaxLength(50);
            entity.Property(item => item.Address).HasColumnName("address").HasMaxLength(500);
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(40).IsRequired();
        });

        builder.Entity<ProcurementRequest>(entity =>
        {
            entity.ToTable("Procurement_Request");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.RequestNumber).IsUnique();
            entity.HasIndex(item => item.Status);
            entity.HasIndex(item => item.VendorId);
            entity.HasIndex(item => item.AssetCategoryId);
            entity.HasIndex(item => item.AssetId);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.RequestNumber).HasColumnName("request_number").HasMaxLength(50).IsRequired();
            entity.Property(item => item.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            entity.Property(item => item.Description).HasColumnName("description").HasMaxLength(2000);
            entity.Property(item => item.RequestedBy).HasColumnName("requested_by").HasMaxLength(150).IsRequired();
            entity.Property(item => item.RequestedDate).HasColumnName("requested_date").IsRequired();
            entity.Property(item => item.RequiredByDate).HasColumnName("required_by_date");
            entity.Property(item => item.Priority).HasColumnName("priority").HasMaxLength(40).IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(40).IsRequired();
            entity.Property(item => item.EstimatedCost).HasColumnName("estimated_cost").HasPrecision(18, 2).IsRequired();
            entity.Property(item => item.VendorId).HasColumnName("vendor_id");
            entity.Property(item => item.AssetCategoryId).HasColumnName("asset_category_id");
            entity.Property(item => item.AssetId).HasColumnName("asset_id");
            entity.Property(item => item.ApprovedBy).HasColumnName("approved_by").HasMaxLength(150);
            entity.Property(item => item.ApprovedDate).HasColumnName("approved_date");
            entity.HasOne(item => item.Vendor)
                .WithMany(item => item.Requests)
                .HasForeignKey(item => item.VendorId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.AssetCategory)
                .WithMany(item => item.ProcurementRequests)
                .HasForeignKey(item => item.AssetCategoryId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.Asset)
                .WithMany(item => item.ProcurementRequests)
                .HasForeignKey(item => item.AssetId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<PurchaseOrder>(entity =>
        {
            entity.ToTable("Purchase_Order");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.OrderNumber).IsUnique();
            entity.HasIndex(item => item.ProcurementRequestId);
            entity.HasIndex(item => item.VendorId);
            entity.HasIndex(item => item.Status);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.OrderNumber).HasColumnName("order_number").HasMaxLength(50).IsRequired();
            entity.Property(item => item.ProcurementRequestId).HasColumnName("procurement_request_id").IsRequired();
            entity.Property(item => item.VendorId).HasColumnName("vendor_id").IsRequired();
            entity.Property(item => item.OrderDate).HasColumnName("order_date").IsRequired();
            entity.Property(item => item.ExpectedDeliveryDate).HasColumnName("expected_delivery_date");
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(40).IsRequired();
            entity.Property(item => item.TotalAmount).HasColumnName("total_amount").HasPrecision(18, 2).IsRequired();
            entity.Property(item => item.Notes).HasColumnName("notes").HasMaxLength(1000);
            entity.HasOne(item => item.ProcurementRequest)
                .WithMany(item => item.PurchaseOrders)
                .HasForeignKey(item => item.ProcurementRequestId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.Vendor)
                .WithMany(item => item.PurchaseOrders)
                .HasForeignKey(item => item.VendorId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        builder.Entity<PurchaseOrderItem>(entity =>
        {
            entity.ToTable("Purchase_Order_Item");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.PurchaseOrderId);
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.PurchaseOrderId).HasColumnName("purchase_order_id").IsRequired();
            entity.Property(item => item.ItemName).HasColumnName("item_name").HasMaxLength(200).IsRequired();
            entity.Property(item => item.Quantity).HasColumnName("quantity").IsRequired();
            entity.Property(item => item.UnitCost).HasColumnName("unit_cost").HasPrecision(18, 2).IsRequired();
            entity.Property(item => item.LineTotal).HasColumnName("line_total").HasPrecision(18, 2).IsRequired();
            entity.HasOne(item => item.PurchaseOrder)
                .WithMany(item => item.Items)
                .HasForeignKey(item => item.PurchaseOrderId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<EducationActivity>(entity =>
        {
            entity.ToTable("Education_Activity");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.CreatedAt);
            entity.HasIndex(item => new { item.Module, item.CreatedAt });
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Module).HasColumnName("module").HasMaxLength(80).IsRequired();
            entity.Property(item => item.Action).HasColumnName("action").HasMaxLength(80).IsRequired();
            entity.Property(item => item.EntityType).HasColumnName("entity_type").HasMaxLength(120).IsRequired();
            entity.Property(item => item.EntityId).HasColumnName("entity_id");
            entity.Property(item => item.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            entity.Property(item => item.Details).HasColumnName("details").HasMaxLength(1000);
            entity.Property(item => item.CreatedAt).HasColumnName("created_at").HasPrecision(0).IsRequired();
        });

        builder.Entity<WorkflowDefinition>(entity =>
        {
            entity.ToTable("Workflow_Definition");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Key).IsUnique();
            entity.HasIndex(item => new { item.Module, item.EntityType });
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Key).HasColumnName("workflow_key").HasMaxLength(120).IsRequired();
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(120).IsRequired();
            entity.Property(item => item.Module).HasColumnName("module").HasMaxLength(80).IsRequired();
            entity.Property(item => item.EntityType).HasColumnName("entity_type").HasMaxLength(120).IsRequired();
            entity.Property(item => item.Description).HasColumnName("description").HasMaxLength(500);
            entity.Property(item => item.IsActive).HasColumnName("is_active").IsRequired();
            entity.Property(item => item.CreatedAt).HasColumnName("created_at").HasPrecision(0).IsRequired();
        });

        builder.Entity<WorkflowStep>(entity =>
        {
            entity.ToTable("Workflow_Step");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.WorkflowDefinitionId, item.Code }).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.WorkflowDefinitionId).HasColumnName("workflow_definition_id").IsRequired();
            entity.Property(item => item.Code).HasColumnName("code").HasMaxLength(60).IsRequired();
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(120).IsRequired();
            entity.Property(item => item.SortOrder).HasColumnName("sort_order").IsRequired();
            entity.Property(item => item.IsStart).HasColumnName("is_start").IsRequired();
            entity.Property(item => item.IsTerminal).HasColumnName("is_terminal").IsRequired();
            entity.Property(item => item.RequiredPermission).HasColumnName("required_permission").HasMaxLength(160);
            entity.HasOne(item => item.Definition)
                .WithMany(item => item.Steps)
                .HasForeignKey(item => item.WorkflowDefinitionId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<WorkflowTransition>(entity =>
        {
            entity.ToTable("Workflow_Transition");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.WorkflowDefinitionId, item.FromStepId, item.Action });
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.WorkflowDefinitionId).HasColumnName("workflow_definition_id").IsRequired();
            entity.Property(item => item.FromStepId).HasColumnName("from_step_id").IsRequired();
            entity.Property(item => item.ToStepId).HasColumnName("to_step_id").IsRequired();
            entity.Property(item => item.Action).HasColumnName("action").HasMaxLength(80).IsRequired();
            entity.Property(item => item.RequiredPermission).HasColumnName("required_permission").HasMaxLength(160);
            entity.HasOne(item => item.Definition)
                .WithMany(item => item.Transitions)
                .HasForeignKey(item => item.WorkflowDefinitionId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.FromStep)
                .WithMany(item => item.OutgoingTransitions)
                .HasForeignKey(item => item.FromStepId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(item => item.ToStep)
                .WithMany(item => item.IncomingTransitions)
                .HasForeignKey(item => item.ToStepId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<WorkflowInstance>(entity =>
        {
            entity.ToTable("Workflow_Instance");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.WorkflowKey).IsUnique();
            entity.HasIndex(item => new { item.Module, item.Status, item.UpdatedAt });
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.WorkflowDefinitionId).HasColumnName("workflow_definition_id");
            entity.Property(item => item.WorkflowKey).HasColumnName("workflow_key").HasMaxLength(180).IsRequired();
            entity.Property(item => item.Module).HasColumnName("module").HasMaxLength(80).IsRequired();
            entity.Property(item => item.EntityType).HasColumnName("entity_type").HasMaxLength(120).IsRequired();
            entity.Property(item => item.EntityId).HasColumnName("entity_id");
            entity.Property(item => item.CurrentStepId).HasColumnName("current_step_id");
            entity.Property(item => item.Title).HasColumnName("title").HasMaxLength(200).IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(80).IsRequired();
            entity.Property(item => item.RequestedBy).HasColumnName("requested_by").HasMaxLength(150);
            entity.Property(item => item.AssignedTo).HasColumnName("assigned_to").HasMaxLength(150);
            entity.Property(item => item.CreatedAt).HasColumnName("created_at").HasPrecision(0).IsRequired();
            entity.Property(item => item.UpdatedAt).HasColumnName("updated_at").HasPrecision(0).IsRequired();
            entity.Property(item => item.DueAt).HasColumnName("due_at").HasPrecision(0);
            entity.Property(item => item.CompletedAt).HasColumnName("completed_at").HasPrecision(0);
            entity.HasOne(item => item.Definition)
                .WithMany(item => item.Instances)
                .HasForeignKey(item => item.WorkflowDefinitionId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(item => item.CurrentStep)
                .WithMany(item => item.Instances)
                .HasForeignKey(item => item.CurrentStepId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        builder.Entity<WorkflowHistory>(entity =>
        {
            entity.ToTable("Workflow_History");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => new { item.WorkflowInstanceId, item.CreatedAt });
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.WorkflowInstanceId).HasColumnName("workflow_instance_id").IsRequired();
            entity.Property(item => item.FromStatus).HasColumnName("from_status").HasMaxLength(80);
            entity.Property(item => item.ToStatus).HasColumnName("to_status").HasMaxLength(80).IsRequired();
            entity.Property(item => item.Action).HasColumnName("action").HasMaxLength(80).IsRequired();
            entity.Property(item => item.Actor).HasColumnName("actor").HasMaxLength(150);
            entity.Property(item => item.Notes).HasColumnName("notes").HasMaxLength(1000);
            entity.Property(item => item.CreatedAt).HasColumnName("created_at").HasPrecision(0).IsRequired();
            entity.HasOne(item => item.Instance)
                .WithMany(item => item.History)
                .HasForeignKey(item => item.WorkflowInstanceId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<EducationRole>(entity =>
        {
            entity.ToTable("Role");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Name).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(100).IsRequired();
            entity.Property(item => item.Description).HasColumnName("description").HasMaxLength(500);
        });

        builder.Entity<EducationUser>(entity =>
        {
            entity.ToTable("User");
            entity.HasKey(item => item.Id);
            entity.HasIndex(item => item.Email).IsUnique();
            entity.Property(item => item.Id).HasColumnName("id");
            entity.Property(item => item.Name).HasColumnName("name").HasMaxLength(150).IsRequired();
            entity.Property(item => item.Email).HasColumnName("email").HasMaxLength(256).IsRequired();
            entity.Property(item => item.Password).HasColumnName("password").HasMaxLength(500).IsRequired();
            entity.Property(item => item.RoleId).HasColumnName("role_id").IsRequired();
            entity.Property(item => item.Status).HasColumnName("status").HasMaxLength(30).IsRequired();
            entity.Property(item => item.CreatedAt).HasColumnName("created_at").HasPrecision(0).IsRequired();
            entity.HasOne(item => item.Role)
                .WithMany(item => item.Users)
                .HasForeignKey(item => item.RoleId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
