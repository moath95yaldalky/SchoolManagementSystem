namespace SchoolManagementSystem.Domain.Entities;

public sealed class AcademicYear
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public bool IsCurrent { get; set; }
    public ICollection<SchoolClass> Classes { get; set; } = [];
}

public sealed class SchoolClass
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
    public int AcademicYearId { get; set; }
    public AcademicYear? AcademicYear { get; set; }
    public ICollection<SchoolSection> Sections { get; set; } = [];
    public ICollection<ClassSubject> Subjects { get; set; } = [];
    public ICollection<Exam> Exams { get; set; } = [];
    public ICollection<Assignment> Assignments { get; set; } = [];
    public ICollection<CommunicationMessage> CommunicationMessages { get; set; } = [];
    public ICollection<NoticeEvent> NoticeEvents { get; set; } = [];
}

public sealed class SchoolSection
{
    public int Id { get; set; }
    public int ClassId { get; set; }
    public SchoolClass? Class { get; set; }
    public required string Name { get; set; }
    public int Capacity { get; set; }
    public int RoomId { get; set; }
    public Room? Room { get; set; }
    public ICollection<Student> Students { get; set; } = [];
    public ICollection<Assignment> Assignments { get; set; } = [];
    public ICollection<CommunicationMessage> CommunicationMessages { get; set; } = [];
    public ICollection<NoticeEvent> NoticeEvents { get; set; } = [];
}

public sealed class Room
{
    public int Id { get; set; }
    public required string RoomNumber { get; set; }
    public required string Name { get; set; }
    public string? Location { get; set; }
    public int Capacity { get; set; }
    public ICollection<SchoolSection> Sections { get; set; } = [];
}

public sealed class Subject
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Code { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    public ICollection<ClassSubject> Classes { get; set; } = [];
    public ICollection<TeacherSubject> Teachers { get; set; } = [];
    public ICollection<Assignment> Assignments { get; set; } = [];
}

public sealed class Teacher
{
    public int Id { get; set; }
    public required string EmployeeNo { get; set; }
    public required string FirstName { get; set; }
    public required string LastName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Qualification { get; set; }
    public ICollection<TeacherSubject> Subjects { get; set; } = [];
    public ICollection<Assignment> Assignments { get; set; } = [];
    public ICollection<CommunicationMessageRecipient> CommunicationRecipients { get; set; } = [];
}

public sealed class ClassSubject
{
    public int ClassId { get; set; }
    public SchoolClass? Class { get; set; }
    public int SubjectId { get; set; }
    public Subject? Subject { get; set; }
    public int AcademicYearId { get; set; }
    public AcademicYear? AcademicYear { get; set; }
}

public sealed class TeacherSubject
{
    public int TeacherId { get; set; }
    public Teacher? Teacher { get; set; }
    public int SubjectId { get; set; }
    public Subject? Subject { get; set; }
    public int AcademicYearId { get; set; }
    public AcademicYear? AcademicYear { get; set; }
}

public sealed class Parent
{
    public int Id { get; set; }
    public required string FirstName { get; set; }
    public required string LastName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public ICollection<StudentParent> Students { get; set; } = [];
    public ICollection<CommunicationMessageRecipient> CommunicationRecipients { get; set; } = [];
}

public sealed class StudentParent
{
    public int StudentId { get; set; }
    public Student? Student { get; set; }
    public int ParentId { get; set; }
    public Parent? Parent { get; set; }
    public required string Relationship { get; set; }
}

public sealed class Attendance
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public Student? Student { get; set; }
    public DateOnly Date { get; set; }
    public required string Status { get; set; }
    public string? Remarks { get; set; }
}

public sealed class Exam
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public int ClassId { get; set; }
    public SchoolClass? Class { get; set; }
    public DateOnly ExamDate { get; set; }
    public decimal TotalMarks { get; set; }
    public ICollection<Marks> Marks { get; set; } = [];
}

public sealed class Marks
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public Student? Student { get; set; }
    public int ExamId { get; set; }
    public Exam? Exam { get; set; }
    public decimal ObtainedMarks { get; set; }
    public string? Grade { get; set; }
}

public sealed class FeeType
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
    public ICollection<Fee> Fees { get; set; } = [];
}

public sealed class Fee
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public Student? Student { get; set; }
    public int FeeTypeId { get; set; }
    public FeeType? FeeType { get; set; }
    public decimal Amount { get; set; }
    public DateOnly DueDate { get; set; }
    public required string Status { get; set; }
    public ICollection<Payment> Payments { get; set; } = [];
}

public sealed class Payment
{
    public int Id { get; set; }
    public int FeeId { get; set; }
    public Fee? Fee { get; set; }
    public decimal Amount { get; set; }
    public DateOnly PaymentDate { get; set; }
    public required string Mode { get; set; }
    public string? TransactionId { get; set; }
    public string? ReceiptNo { get; set; }
}

public sealed class AdmissionApplication
{
    public int Id { get; set; }
    public required string ApplicationNo { get; set; }
    public required string ApplicantName { get; set; }
    public string? GuardianName { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public int AppliedClassId { get; set; }
    public SchoolClass? AppliedClass { get; set; }
    public DateOnly ApplicationDate { get; set; }
    public required string Status { get; set; }
    public string? Notes { get; set; }
}

public sealed class TransportRoute
{
    public int Id { get; set; }
    public required string RouteCode { get; set; }
    public required string Name { get; set; }
    public int? VehicleId { get; set; }
    public TransportVehicle? Vehicle { get; set; }
    public string? VehicleNo { get; set; }
    public int? DriverId { get; set; }
    public TransportDriver? Driver { get; set; }
    public string? DriverName { get; set; }
    public string? DriverPhone { get; set; }
    public int Capacity { get; set; }
    public required string Status { get; set; }
    public ICollection<StudentTransportAssignment> StudentAssignments { get; set; } = [];
    public ICollection<CommunicationMessage> CommunicationMessages { get; set; } = [];
}

public sealed class TransportVehicle
{
    public int Id { get; set; }
    public required string VehicleNo { get; set; }
    public string? PlateNo { get; set; }
    public string? Model { get; set; }
    public int Capacity { get; set; }
    public required string Status { get; set; }
    public ICollection<TransportRoute> Routes { get; set; } = [];
}

public sealed class TransportDriver
{
    public int Id { get; set; }
    public required string FullName { get; set; }
    public string? Phone { get; set; }
    public string? LicenseNo { get; set; }
    public DateOnly? LicenseExpiry { get; set; }
    public required string Status { get; set; }
    public ICollection<TransportRoute> Routes { get; set; } = [];
}

public sealed class StudentTransportAssignment
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public Student? Student { get; set; }
    public int TransportRouteId { get; set; }
    public TransportRoute? TransportRoute { get; set; }
    public required string PickupPoint { get; set; }
    public string? DropoffPoint { get; set; }
    public decimal FeeAmount { get; set; }
    public DateOnly StartDate { get; set; }
    public required string Status { get; set; }
}

public sealed class CommunicationMessage
{
    public int Id { get; set; }
    public int? CreatedByUserId { get; set; }
    public EducationUser? CreatedByUser { get; set; }
    public int? ClassId { get; set; }
    public SchoolClass? Class { get; set; }
    public int? SectionId { get; set; }
    public SchoolSection? Section { get; set; }
    public int? TransportRouteId { get; set; }
    public TransportRoute? TransportRoute { get; set; }
    public required string Channel { get; set; }
    public required string Audience { get; set; }
    public required string Subject { get; set; }
    public required string Body { get; set; }
    public int RecipientCount { get; set; }
    public required string Status { get; set; }
    public DateTimeOffset ScheduledAt { get; set; }
    public DateTimeOffset? SentAt { get; set; }
    public ICollection<CommunicationMessageRecipient> Recipients { get; set; } = [];
}

public sealed class CommunicationMessageRecipient
{
    public int Id { get; set; }
    public int CommunicationMessageId { get; set; }
    public CommunicationMessage? CommunicationMessage { get; set; }
    public int? StudentId { get; set; }
    public Student? Student { get; set; }
    public int? ParentId { get; set; }
    public Parent? Parent { get; set; }
    public int? TeacherId { get; set; }
    public Teacher? Teacher { get; set; }
    public int? UserId { get; set; }
    public EducationUser? User { get; set; }
    public string? RecipientName { get; set; }
    public string? RecipientEmail { get; set; }
    public string? RecipientPhone { get; set; }
    public required string DeliveryStatus { get; set; }
    public DateTimeOffset? DeliveredAt { get; set; }
}

public sealed class LibraryBook
{
    public int Id { get; set; }
    public required string Isbn { get; set; }
    public required string Title { get; set; }
    public string? Author { get; set; }
    public string? Category { get; set; }
    public int CopiesTotal { get; set; }
    public int CopiesAvailable { get; set; }
    public required string Status { get; set; }
    public ICollection<LibraryLoan> Loans { get; set; } = [];
}

public sealed class LibraryLoan
{
    public int Id { get; set; }
    public int BookId { get; set; }
    public LibraryBook? Book { get; set; }
    public int StudentId { get; set; }
    public Student? Student { get; set; }
    public DateOnly IssueDate { get; set; }
    public DateOnly DueDate { get; set; }
    public DateOnly? ReturnDate { get; set; }
    public required string Status { get; set; }
}

public sealed class NoticeEvent
{
    public int Id { get; set; }
    public int? CreatedByUserId { get; set; }
    public EducationUser? CreatedByUser { get; set; }
    public int? ClassId { get; set; }
    public SchoolClass? Class { get; set; }
    public int? SectionId { get; set; }
    public SchoolSection? Section { get; set; }
    public required string Title { get; set; }
    public required string Category { get; set; }
    public required string Audience { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public required string Status { get; set; }
    public string? Description { get; set; }
}

public sealed class Assignment
{
    public int Id { get; set; }
    public required string AssignmentNo { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }
    public int ClassId { get; set; }
    public SchoolClass? Class { get; set; }
    public int? SectionId { get; set; }
    public SchoolSection? Section { get; set; }
    public int SubjectId { get; set; }
    public Subject? Subject { get; set; }
    public int? TeacherId { get; set; }
    public Teacher? Teacher { get; set; }
    public DateOnly AssignedDate { get; set; }
    public DateOnly DueDate { get; set; }
    public decimal TotalMarks { get; set; }
    public required string Status { get; set; }
    public ICollection<AssignmentSubmission> Submissions { get; set; } = [];
}

public sealed class AssignmentSubmission
{
    public int Id { get; set; }
    public int AssignmentId { get; set; }
    public Assignment? Assignment { get; set; }
    public int StudentId { get; set; }
    public Student? Student { get; set; }
    public DateTimeOffset? SubmittedAt { get; set; }
    public required string Status { get; set; }
    public decimal? ObtainedMarks { get; set; }
    public string? Feedback { get; set; }
}

public sealed class Asset
{
    public int Id { get; set; }
    public required string AssetCode { get; set; }
    public required string Name { get; set; }
    public int? CategoryId { get; set; }
    public AssetCategory? CategoryRecord { get; set; }
    public required string Category { get; set; }
    public string? Brand { get; set; }
    public string? Model { get; set; }
    public string? SerialNumber { get; set; }
    public int? LocationId { get; set; }
    public AssetLocation? LocationRecord { get; set; }
    public required string Location { get; set; }
    public string? AssignedTo { get; set; }
    public required string Status { get; set; }
    public required string Condition { get; set; }
    public DateOnly PurchaseDate { get; set; }
    public decimal PurchaseCost { get; set; }
    public decimal CurrentValue { get; set; }
    public DateOnly? WarrantyExpiry { get; set; }
    public DateOnly? NextMaintenanceDate { get; set; }
    public string? Supplier { get; set; }
    public string? Notes { get; set; }
    public ICollection<AssetAssignment> Assignments { get; set; } = [];
    public ICollection<AssetMaintenance> MaintenanceRecords { get; set; } = [];
    public ICollection<AssetDocument> Documents { get; set; } = [];
    public ICollection<ProcurementRequest> ProcurementRequests { get; set; } = [];
}

public sealed class AssetCategory
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
    public decimal DepreciationRate { get; set; }
    public int MaintenanceCycleDays { get; set; }
    public ICollection<Asset> Assets { get; set; } = [];
    public ICollection<ProcurementRequest> ProcurementRequests { get; set; } = [];
}

public sealed class AssetLocation
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string LocationType { get; set; }
    public string? Building { get; set; }
    public string? Floor { get; set; }
    public string? RoomNumber { get; set; }
    public int? ResponsiblePersonId { get; set; }
    public EducationUser? ResponsiblePersonUser { get; set; }
    public string? ResponsiblePerson { get; set; }
    public ICollection<Asset> Assets { get; set; } = [];
    public ICollection<AssetAssignment> Assignments { get; set; } = [];
}

public sealed class AssetAssignment
{
    public int Id { get; set; }
    public int AssetId { get; set; }
    public Asset? Asset { get; set; }
    public required string AssigneeType { get; set; }
    public int? AssignedToId { get; set; }
    public required string AssignedTo { get; set; }
    public int? LocationId { get; set; }
    public AssetLocation? Location { get; set; }
    public string? AssignedBy { get; set; }
    public DateTimeOffset AssignedAt { get; set; }
    public DateTimeOffset? ExpectedReturnAt { get; set; }
    public DateTimeOffset? ReturnedAt { get; set; }
    public string? ReturnCondition { get; set; }
}

public sealed class AssetMaintenance
{
    public int Id { get; set; }
    public int AssetId { get; set; }
    public Asset? Asset { get; set; }
    public required string IssueTitle { get; set; }
    public string? IssueDescription { get; set; }
    public required string Priority { get; set; }
    public required string Status { get; set; }
    public DateTimeOffset ReportedAt { get; set; }
    public DateTimeOffset? StartedAt { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
    public decimal? ActualCost { get; set; }
}

public sealed class AssetDocument
{
    public int Id { get; set; }
    public int AssetId { get; set; }
    public Asset? Asset { get; set; }
    public required string DocumentType { get; set; }
    public required string FileName { get; set; }
    public string? FileUrl { get; set; }
    public string? UploadedBy { get; set; }
    public DateTimeOffset UploadedAt { get; set; }
}

public sealed class ProcurementVendor
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public string? ContactPerson { get; set; }
    public string? Email { get; set; }
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public required string Status { get; set; }
    public ICollection<ProcurementRequest> Requests { get; set; } = [];
    public ICollection<PurchaseOrder> PurchaseOrders { get; set; } = [];
}

public sealed class ProcurementRequest
{
    public int Id { get; set; }
    public required string RequestNumber { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }
    public required string RequestedBy { get; set; }
    public DateOnly RequestedDate { get; set; }
    public DateOnly? RequiredByDate { get; set; }
    public required string Priority { get; set; }
    public required string Status { get; set; }
    public decimal EstimatedCost { get; set; }
    public int? VendorId { get; set; }
    public ProcurementVendor? Vendor { get; set; }
    public int? AssetCategoryId { get; set; }
    public AssetCategory? AssetCategory { get; set; }
    public int? AssetId { get; set; }
    public Asset? Asset { get; set; }
    public string? ApprovedBy { get; set; }
    public DateOnly? ApprovedDate { get; set; }
    public ICollection<PurchaseOrder> PurchaseOrders { get; set; } = [];
}

public sealed class PurchaseOrder
{
    public int Id { get; set; }
    public required string OrderNumber { get; set; }
    public int ProcurementRequestId { get; set; }
    public ProcurementRequest? ProcurementRequest { get; set; }
    public int VendorId { get; set; }
    public ProcurementVendor? Vendor { get; set; }
    public DateOnly OrderDate { get; set; }
    public DateOnly? ExpectedDeliveryDate { get; set; }
    public required string Status { get; set; }
    public decimal TotalAmount { get; set; }
    public string? Notes { get; set; }
    public ICollection<PurchaseOrderItem> Items { get; set; } = [];
}

public sealed class PurchaseOrderItem
{
    public int Id { get; set; }
    public int PurchaseOrderId { get; set; }
    public PurchaseOrder? PurchaseOrder { get; set; }
    public required string ItemName { get; set; }
    public int Quantity { get; set; }
    public decimal UnitCost { get; set; }
    public decimal LineTotal { get; set; }
}

public sealed class EducationRole
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
    public ICollection<EducationUser> Users { get; set; } = [];
}

public sealed class EducationUser
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
    public required string Password { get; set; }
    public int RoleId { get; set; }
    public EducationRole? Role { get; set; }
    public required string Status { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<CommunicationMessage> CreatedCommunicationMessages { get; set; } = [];
    public ICollection<CommunicationMessageRecipient> CommunicationRecipients { get; set; } = [];
    public ICollection<NoticeEvent> CreatedNoticeEvents { get; set; } = [];
}
