namespace SchoolManagementSystem.Application.Education;

public sealed record EducationReferenceDataDto(
    IReadOnlyCollection<AcademicYearDto> AcademicYears,
    IReadOnlyCollection<RoomDto> Rooms,
    IReadOnlyCollection<SchoolClassDto> Classes,
    IReadOnlyCollection<SectionDto> Sections,
    IReadOnlyCollection<SubjectDto> Subjects,
    IReadOnlyCollection<TeacherDto> Teachers,
    IReadOnlyCollection<ParentDto> Parents,
    IReadOnlyCollection<FeeTypeDto> FeeTypes,
    IReadOnlyCollection<ExamDto> Exams,
    IReadOnlyCollection<FeeDto> Fees,
    IReadOnlyCollection<AdmissionApplicationDto> AdmissionApplications,
    IReadOnlyCollection<AttendanceDto> Attendances,
    IReadOnlyCollection<MarksDto> Marks,
    IReadOnlyCollection<PaymentDto> Payments,
    IReadOnlyCollection<TransportRouteDto> TransportRoutes,
    IReadOnlyCollection<StudentTransportAssignmentDto> TransportAssignments,
    IReadOnlyCollection<TransportDriverDto> TransportDrivers,
    IReadOnlyCollection<TransportVehicleDto> TransportVehicles,
    IReadOnlyCollection<CommunicationMessageDto> CommunicationMessages,
    IReadOnlyCollection<LibraryBookDto> LibraryBooks,
    IReadOnlyCollection<LibraryLoanDto> LibraryLoans,
    IReadOnlyCollection<NoticeEventDto> NoticeEvents,
    IReadOnlyCollection<AssignmentDto> Assignments,
    IReadOnlyCollection<AssignmentSubmissionDto> AssignmentSubmissions,
    IReadOnlyCollection<AssetDto> Assets,
    IReadOnlyCollection<AssetCategoryDto> AssetCategories,
    IReadOnlyCollection<AssetLocationDto> AssetLocations,
    IReadOnlyCollection<AssetAssignmentDto> AssetAssignments,
    IReadOnlyCollection<AssetMaintenanceDto> AssetMaintenanceRecords,
    IReadOnlyCollection<AssetDocumentDto> AssetDocuments,
    IReadOnlyCollection<ProcurementVendorDto> ProcurementVendors,
    IReadOnlyCollection<ProcurementRequestDto> ProcurementRequests,
    IReadOnlyCollection<PurchaseOrderDto> PurchaseOrders,
    IReadOnlyCollection<PurchaseOrderItemDto> PurchaseOrderItems,
    IReadOnlyCollection<WorkflowInstanceDto> Workflows,
    IReadOnlyCollection<EducationActivityDto> Activities);

public sealed record EducationActivityDto(
    int Id,
    string Module,
    string Action,
    string EntityType,
    int? EntityId,
    string Title,
    string? Details,
    DateTimeOffset CreatedAt);

public sealed record WorkflowDefinitionDto(
    int Id,
    string Key,
    string Name,
    string Module,
    string EntityType,
    string? Description,
    bool IsActive,
    IReadOnlyCollection<WorkflowStepDto> Steps,
    IReadOnlyCollection<WorkflowTransitionDto> Transitions);

public sealed record WorkflowStepDto(
    int Id,
    string Code,
    string Name,
    int SortOrder,
    bool IsStart,
    bool IsTerminal,
    string? RequiredPermission);

public sealed record WorkflowTransitionDto(
    int Id,
    int FromStepId,
    string FromStepCode,
    int ToStepId,
    string ToStepCode,
    string Action,
    string? RequiredPermission);

public sealed record WorkflowInstanceDto(
    int Id,
    string WorkflowKey,
    int? WorkflowDefinitionId,
    string? WorkflowDefinitionName,
    string Module,
    string EntityType,
    int? EntityId,
    int? CurrentStepId,
    string? CurrentStepCode,
    string Title,
    string Status,
    string? RequestedBy,
    string? AssignedTo,
    DateTimeOffset CreatedAt,
    DateTimeOffset UpdatedAt,
    DateTimeOffset? DueAt,
    DateTimeOffset? CompletedAt,
    IReadOnlyCollection<WorkflowHistoryDto> History);

public sealed record WorkflowHistoryDto(
    int Id,
    string? FromStatus,
    string ToStatus,
    string Action,
    string? Actor,
    string? Notes,
    DateTimeOffset CreatedAt);

public sealed record AcademicYearDto(int Id, string Name, DateOnly StartDate, DateOnly EndDate, bool IsCurrent);

public sealed record RoomDto(int Id, string RoomNumber, string Name, string? Location, int Capacity);

public sealed record SchoolClassDto(int Id, string Name, string? Description, int AcademicYearId, string AcademicYearName);

public sealed record SectionDto(
    int Id,
    int ClassId,
    string ClassName,
    string Name,
    int Capacity,
    int RoomId,
    string RoomName,
    int StudentCount);

public sealed record SubjectDto(int Id, string Name, string Code, string? Description, bool IsActive);

public sealed record TeacherDto(
    int Id,
    string EmployeeNo,
    string FirstName,
    string LastName,
    string FullName,
    string? Email,
    string? Phone,
    string? Qualification);

public sealed record ClassSubjectDto(int ClassId, string ClassName, int SubjectId, string SubjectName, int AcademicYearId, string AcademicYearName);

public sealed record TeacherSubjectDto(int TeacherId, string TeacherName, int SubjectId, string SubjectName, int AcademicYearId, string AcademicYearName);

public sealed record ParentDto(int Id, string FirstName, string LastName, string FullName, string? Email, string? Phone, string? Address);

public sealed record StudentParentDto(int StudentId, string StudentName, int ParentId, string ParentName, string Relationship);

public sealed record AttendanceDto(int Id, int StudentId, string StudentName, DateOnly Date, string Status, string? Remarks);

public sealed record ExamDto(int Id, string Name, int ClassId, string ClassName, DateOnly ExamDate, decimal TotalMarks);

public sealed record MarksDto(int Id, int StudentId, string StudentName, int ExamId, string ExamName, decimal ObtainedMarks, string? Grade);

public sealed record FeeTypeDto(int Id, string Name, string? Description);

public sealed record FeeDto(int Id, int StudentId, string StudentName, int FeeTypeId, string FeeTypeName, decimal Amount, DateOnly DueDate, string Status);

public sealed record PaymentDto(int Id, int FeeId, decimal Amount, DateOnly PaymentDate, string Mode, string? TransactionId, string? ReceiptNo);

public sealed record AdmissionApplicationDto(
    int Id,
    string ApplicationNo,
    string ApplicantName,
    string? GuardianName,
    string? Email,
    string? Phone,
    int AppliedClassId,
    string AppliedClassName,
    DateOnly ApplicationDate,
    string Status,
    string? Notes);

public sealed record TransportRouteDto(
    int Id,
    string RouteCode,
    string Name,
    string? VehicleNo,
    string? DriverName,
    string? DriverPhone,
    int Capacity,
    string Status,
    int AssignedStudents);

public sealed record TransportDriverDto(
    int Id,
    string FullName,
    string? Phone,
    string? LicenseNo,
    DateOnly? LicenseExpiry,
    string Status);

public sealed record TransportVehicleDto(
    int Id,
    string VehicleNo,
    string? PlateNo,
    string? Model,
    int Capacity,
    string Status);

public sealed record StudentTransportAssignmentDto(
    int Id,
    int StudentId,
    string StudentName,
    int TransportRouteId,
    string RouteName,
    string PickupPoint,
    string? DropoffPoint,
    decimal FeeAmount,
    DateOnly StartDate,
    string Status);

public sealed record CommunicationMessageDto(
    int Id,
    int? CreatedByUserId,
    string? CreatedByUserName,
    int? ClassId,
    string? ClassName,
    int? SectionId,
    string? SectionName,
    int? TransportRouteId,
    string? TransportRouteName,
    string Channel,
    string Audience,
    string Subject,
    string Body,
    int RecipientCount,
    string Status,
    DateTimeOffset ScheduledAt,
    DateTimeOffset? SentAt,
    IReadOnlyCollection<CommunicationMessageRecipientDto> Recipients);

public sealed record CommunicationMessageRecipientDto(
    int Id,
    int? StudentId,
    string? StudentName,
    int? ParentId,
    string? ParentName,
    int? TeacherId,
    string? TeacherName,
    int? UserId,
    string? UserName,
    string? RecipientName,
    string? RecipientEmail,
    string? RecipientPhone,
    string DeliveryStatus,
    DateTimeOffset? DeliveredAt);

public sealed record LibraryBookDto(
    int Id,
    string Isbn,
    string Title,
    string? Author,
    string? Category,
    int CopiesTotal,
    int CopiesAvailable,
    string Status);

public sealed record LibraryLoanDto(
    int Id,
    int BookId,
    string BookTitle,
    int StudentId,
    string StudentName,
    DateOnly IssueDate,
    DateOnly DueDate,
    DateOnly? ReturnDate,
    string Status);

public sealed record NoticeEventDto(
    int Id,
    int? CreatedByUserId,
    string? CreatedByUserName,
    int? ClassId,
    string? ClassName,
    int? SectionId,
    string? SectionName,
    string Title,
    string Category,
    string Audience,
    DateOnly StartDate,
    DateOnly EndDate,
    string Status,
    string? Description);

public sealed record AssignmentDto(
    int Id,
    string AssignmentNo,
    string Title,
    string? Description,
    int ClassId,
    string ClassName,
    int? SectionId,
    string? SectionName,
    int SubjectId,
    string SubjectName,
    int? TeacherId,
    string? TeacherName,
    DateOnly AssignedDate,
    DateOnly DueDate,
    decimal TotalMarks,
    string Status,
    int SubmissionCount);

public sealed record AssignmentSubmissionDto(
    int Id,
    int AssignmentId,
    string AssignmentTitle,
    int StudentId,
    string StudentName,
    DateTimeOffset? SubmittedAt,
    string Status,
    decimal? ObtainedMarks,
    string? Feedback);

public sealed record AssetDto(
    int Id,
    string AssetCode,
    string Name,
    string Category,
    string? Brand,
    string? Model,
    string? SerialNumber,
    string Location,
    string? AssignedTo,
    string Status,
    string Condition,
    DateOnly PurchaseDate,
    decimal PurchaseCost,
    decimal CurrentValue,
    DateOnly? WarrantyExpiry,
    DateOnly? NextMaintenanceDate,
    string? Supplier,
    string? Notes);

public sealed record AssetCategoryDto(
    int Id,
    string Name,
    string? Description,
    decimal DepreciationRate,
    int MaintenanceCycle);

public sealed record AssetLocationDto(
    int Id,
    string Name,
    string LocationType,
    string? Building,
    string? Floor,
    string? RoomNumber,
    int? ResponsiblePersonId,
    string? ResponsiblePersonName,
    string? ResponsiblePerson);

public sealed record AssetAssignmentDto(
    int Id,
    int AssetId,
    string AssetCode,
    string AssetName,
    string AssignedToType,
    int? AssignedToId,
    string AssignedTo,
    int? LocationId,
    string? LocationName,
    string? AssignedBy,
    DateTimeOffset AssignedAt,
    DateTimeOffset? ExpectedReturnAt,
    DateTimeOffset? ReturnedAt,
    string? ReturnCondition);

public sealed record AssetMaintenanceDto(
    int Id,
    int AssetId,
    string AssetCode,
    string AssetName,
    string IssueTitle,
    string? IssueDescription,
    string Priority,
    string Status,
    DateTimeOffset ReportedAt,
    DateTimeOffset? StartedAt,
    DateTimeOffset? CompletedAt,
    decimal? ActualCost);

public sealed record AssetDocumentDto(
    int Id,
    int AssetId,
    string AssetCode,
    string AssetName,
    string DocumentType,
    string FileName,
    string? FileUrl,
    string? UploadedBy,
    DateTimeOffset UploadedAt);

public sealed record ProcurementVendorDto(
    int Id,
    string Name,
    string? ContactPerson,
    string? Email,
    string? Phone,
    string? Address,
    string Status);

public sealed record ProcurementRequestDto(
    int Id,
    string RequestNumber,
    string Title,
    string? Description,
    string RequestedBy,
    DateOnly RequestedDate,
    DateOnly? RequiredByDate,
    string Priority,
    string Status,
    decimal EstimatedCost,
    int? VendorId,
    string? VendorName,
    int? AssetCategoryId,
    string? AssetCategoryName,
    int? AssetId,
    string? AssetName,
    string? ApprovedBy,
    DateOnly? ApprovedDate);

public sealed record PurchaseOrderDto(
    int Id,
    string OrderNumber,
    int ProcurementRequestId,
    string ProcurementRequestTitle,
    int VendorId,
    string VendorName,
    DateOnly OrderDate,
    DateOnly? ExpectedDeliveryDate,
    string Status,
    decimal TotalAmount,
    string? Notes,
    int ItemCount);

public sealed record PurchaseOrderItemDto(
    int Id,
    int PurchaseOrderId,
    string PurchaseOrderNumber,
    string ItemName,
    int Quantity,
    decimal UnitCost,
    decimal LineTotal);

public sealed class CreateAcademicYearRequest
{
    public string? Name { get; init; }
    public DateOnly StartDate { get; init; }
    public DateOnly EndDate { get; init; }
    public bool IsCurrent { get; init; }
}

public sealed class CreateRoomRequest
{
    public string? RoomNumber { get; init; }
    public string? Name { get; init; }
    public string? Location { get; init; }
    public int Capacity { get; init; }
}

public sealed class CreateClassRequest
{
    public string? Name { get; init; }
    public string? Description { get; init; }
    public int AcademicYearId { get; init; }
}

public sealed class CreateSectionRequest
{
    public int ClassId { get; init; }
    public string? Name { get; init; }
    public int Capacity { get; init; }
    public int RoomId { get; init; }
}

public sealed class CreateSubjectRequest
{
    public string? Name { get; init; }
    public string? Code { get; init; }
    public string? Description { get; init; }
    public bool IsActive { get; init; } = true;
}

public sealed class CreateTeacherRequest
{
    public string? EmployeeNo { get; init; }
    public string? FirstName { get; init; }
    public string? LastName { get; init; }
    public string? Email { get; init; }
    public string? Phone { get; init; }
    public string? Qualification { get; init; }
}

public sealed record AssignClassSubjectRequest(int ClassId, int SubjectId, int AcademicYearId);

public sealed record AssignTeacherSubjectRequest(int TeacherId, int SubjectId, int AcademicYearId);

public sealed class CreateParentRequest
{
    public string? FirstName { get; init; }
    public string? LastName { get; init; }
    public string? Email { get; init; }
    public string? Phone { get; init; }
    public string? Address { get; init; }
}

public sealed record LinkStudentParentRequest(int StudentId, int ParentId, string Relationship);

public sealed record RecordAttendanceRequest(int StudentId, DateOnly Date, string Status, string? Remarks);

public sealed record CreateExamRequest(string Name, int ClassId, DateOnly ExamDate, decimal TotalMarks);

public sealed record RecordMarksRequest(int StudentId, int ExamId, decimal ObtainedMarks, string? Grade);

public sealed class CreateFeeTypeRequest
{
    public string? Name { get; init; }
    public string? Description { get; init; }
}

public sealed record CreateFeeRequest(int StudentId, int FeeTypeId, decimal Amount, DateOnly DueDate, string Status);

public sealed record RecordPaymentRequest(int FeeId, decimal Amount, DateOnly PaymentDate, string Mode, string? TransactionId, string? ReceiptNo);

public sealed record SettleFeeRequest(DateOnly PaymentDate, string Mode, string? TransactionId, string? ReceiptNo);

public sealed class CreateAdmissionApplicationRequest
{
    public string? ApplicationNo { get; init; }
    public string? ApplicantName { get; init; }
    public string? GuardianName { get; init; }
    public string? Email { get; init; }
    public string? Phone { get; init; }
    public int AppliedClassId { get; init; }
    public DateOnly ApplicationDate { get; init; }
    public string? Status { get; init; }
    public string? Notes { get; init; }
}

public sealed record UpdateAdmissionStatusRequest(string Status, string? Notes);

public sealed class CreateTransportRouteRequest
{
    public string? RouteCode { get; init; }
    public string? Name { get; init; }
    public int? VehicleId { get; init; }
    public string? VehicleNo { get; init; }
    public int? DriverId { get; init; }
    public string? DriverName { get; init; }
    public string? DriverPhone { get; init; }
    public int Capacity { get; init; }
    public string? Status { get; init; }
}

public sealed class CreateTransportDriverRequest
{
    public string? FullName { get; init; }
    public string? Phone { get; init; }
    public string? LicenseNo { get; init; }
    public DateOnly? LicenseExpiry { get; init; }
    public string? Status { get; init; }
}

public sealed class CreateTransportVehicleRequest
{
    public string? VehicleNo { get; init; }
    public string? PlateNo { get; init; }
    public string? Model { get; init; }
    public int Capacity { get; init; }
    public string? Status { get; init; }
}

public sealed record AssignStudentTransportRequest(
    int StudentId,
    int TransportRouteId,
    string PickupPoint,
    string? DropoffPoint,
    decimal FeeAmount,
    DateOnly StartDate,
    string Status);

public sealed record CreateCommunicationMessageRequest(
    string Channel,
    string Audience,
    string Subject,
    string Body,
    int RecipientCount,
    string Status,
    DateTimeOffset ScheduledAt,
    int? CreatedByUserId = null,
    int? ClassId = null,
    int? SectionId = null,
    int? TransportRouteId = null);

public sealed class CreateLibraryBookRequest
{
    public string? Isbn { get; init; }
    public string? Title { get; init; }
    public string? Author { get; init; }
    public string? Category { get; init; }
    public int CopiesTotal { get; init; }
    public int CopiesAvailable { get; init; }
    public string? Status { get; init; }
}

public sealed record RecordLibraryLoanRequest(
    int BookId,
    int StudentId,
    DateOnly IssueDate,
    DateOnly DueDate,
    DateOnly? ReturnDate,
    string Status);

public sealed record ReturnLibraryLoanRequest(DateOnly ReturnDate);

public sealed class CreateNoticeEventRequest
{
    public int? CreatedByUserId { get; init; }
    public int? ClassId { get; init; }
    public int? SectionId { get; init; }
    public string? Title { get; init; }
    public string? Category { get; init; }
    public string? Audience { get; init; }
    public DateOnly StartDate { get; init; }
    public DateOnly EndDate { get; init; }
    public string? Status { get; init; }
    public string? Description { get; init; }
}

public sealed record UpdateNoticeStatusRequest(string Status);

public sealed class CreateAssignmentRequest
{
    public string? AssignmentNo { get; init; }
    public string? Title { get; init; }
    public string? Description { get; init; }
    public int ClassId { get; init; }
    public int? SectionId { get; init; }
    public int SubjectId { get; init; }
    public int? TeacherId { get; init; }
    public DateOnly AssignedDate { get; init; }
    public DateOnly DueDate { get; init; }
    public decimal TotalMarks { get; init; }
    public string? Status { get; init; }
}

public sealed class CreateAssignmentSubmissionRequest
{
    public int AssignmentId { get; init; }
    public int StudentId { get; init; }
    public DateTimeOffset? SubmittedAt { get; init; }
    public string? Status { get; init; }
    public decimal? ObtainedMarks { get; init; }
    public string? Feedback { get; init; }
}

public sealed class CreateAssetRequest
{
    public string? AssetCode { get; init; }
    public string? Name { get; init; }
    public string? Category { get; init; }
    public string? Brand { get; init; }
    public string? Model { get; init; }
    public string? SerialNumber { get; init; }
    public string? Location { get; init; }
    public string? AssignedTo { get; init; }
    public string? Status { get; init; }
    public string? Condition { get; init; }
    public DateOnly PurchaseDate { get; init; }
    public decimal PurchaseCost { get; init; }
    public decimal CurrentValue { get; init; }
    public DateOnly? WarrantyExpiry { get; init; }
    public DateOnly? NextMaintenanceDate { get; init; }
    public string? Supplier { get; init; }
    public string? Notes { get; init; }
}

public sealed class CreateAssetCategoryRequest
{
    public string? Name { get; init; }
    public string? Description { get; init; }
    public decimal DepreciationRate { get; init; } = 10m;
    public int MaintenanceCycle { get; init; } = 180;
}

public sealed class CreateAssetLocationRequest
{
    public string? Name { get; init; }
    public string? LocationType { get; init; }
    public string? Building { get; init; }
    public string? Floor { get; init; }
    public string? RoomNumber { get; init; }
    public int? ResponsiblePersonId { get; init; }
    public string? ResponsiblePerson { get; init; }
}

public sealed class CreateAssetAssignmentRequest
{
    public int AssetId { get; init; }
    public string? AssignedToType { get; init; }
    public int? AssignedToId { get; init; }
    public string? AssignedTo { get; init; }
    public int? LocationId { get; init; }
    public string? AssignedBy { get; init; }
    public DateTimeOffset? AssignedAt { get; init; }
    public DateTimeOffset? ExpectedReturnAt { get; init; }
    public string? ReturnCondition { get; init; }
}

public sealed class CreateAssetMaintenanceRequest
{
    public int AssetId { get; init; }
    public string? IssueTitle { get; init; }
    public string? IssueDescription { get; init; }
    public string? Priority { get; init; }
    public string? Status { get; init; }
    public DateTimeOffset? ReportedAt { get; init; }
    public DateTimeOffset? StartedAt { get; init; }
    public DateTimeOffset? CompletedAt { get; init; }
    public decimal? ActualCost { get; init; }
}

public sealed class CreateAssetDocumentRequest
{
    public int AssetId { get; init; }
    public string? DocumentType { get; init; }
    public string? FileName { get; init; }
    public string? FileUrl { get; init; }
    public string? UploadedBy { get; init; }
    public DateTimeOffset? UploadedAt { get; init; }
}

public sealed class CreateProcurementVendorRequest
{
    public string? Name { get; init; }
    public string? ContactPerson { get; init; }
    public string? Email { get; init; }
    public string? Phone { get; init; }
    public string? Address { get; init; }
    public string? Status { get; init; }
}

public sealed class CreateProcurementRequestRequest
{
    public string? RequestNumber { get; init; }
    public string? Title { get; init; }
    public string? Description { get; init; }
    public string? RequestedBy { get; init; }
    public DateOnly RequestedDate { get; init; }
    public DateOnly? RequiredByDate { get; init; }
    public string? Priority { get; init; }
    public string? Status { get; init; }
    public decimal EstimatedCost { get; init; }
    public int? VendorId { get; init; }
    public int? AssetCategoryId { get; init; }
    public int? AssetId { get; init; }
    public string? ApprovedBy { get; init; }
    public DateOnly? ApprovedDate { get; init; }
}

public sealed class CreatePurchaseOrderRequest
{
    public string? OrderNumber { get; init; }
    public int ProcurementRequestId { get; init; }
    public int VendorId { get; init; }
    public DateOnly OrderDate { get; init; }
    public DateOnly? ExpectedDeliveryDate { get; init; }
    public string? Status { get; init; }
    public decimal TotalAmount { get; init; }
    public string? Notes { get; init; }
}

public sealed class CreatePurchaseOrderItemRequest
{
    public int PurchaseOrderId { get; init; }
    public string? ItemName { get; init; }
    public int Quantity { get; init; }
    public decimal UnitCost { get; init; }
}

public sealed class CreateWorkflowRequest
{
    public string? WorkflowDefinitionKey { get; init; }
    public string? WorkflowKey { get; init; }
    public string? Module { get; init; }
    public string? EntityType { get; init; }
    public int? EntityId { get; init; }
    public string? Title { get; init; }
    public string? Status { get; init; }
    public string? RequestedBy { get; init; }
    public string? AssignedTo { get; init; }
    public DateTimeOffset? DueAt { get; init; }
    public string? Notes { get; init; }
}

public sealed class TransitionWorkflowRequest
{
    public string? Action { get; init; }
    public string? Status { get; init; }
    public string? Actor { get; init; }
    public string? AssignedTo { get; init; }
    public DateTimeOffset? DueAt { get; init; }
    public string? Notes { get; init; }
}
