using SchoolManagementSystem.Application.Education;

namespace SchoolManagementSystem.Application.Abstractions;

public interface IEducationService
{
    Task<EducationReferenceDataDto> GetReferenceDataAsync(CancellationToken cancellationToken);
    Task<AcademicYearDto> CreateAcademicYearAsync(CreateAcademicYearRequest request, CancellationToken cancellationToken);
    Task<RoomDto> CreateRoomAsync(CreateRoomRequest request, CancellationToken cancellationToken);
    Task<SchoolClassDto> CreateClassAsync(CreateClassRequest request, CancellationToken cancellationToken);
    Task<SectionDto> CreateSectionAsync(CreateSectionRequest request, CancellationToken cancellationToken);
    Task<SubjectDto> CreateSubjectAsync(CreateSubjectRequest request, CancellationToken cancellationToken);
    Task<TeacherDto> CreateTeacherAsync(CreateTeacherRequest request, CancellationToken cancellationToken);
    Task<ClassSubjectDto> AssignSubjectToClassAsync(AssignClassSubjectRequest request, CancellationToken cancellationToken);
    Task<TeacherSubjectDto> AssignSubjectToTeacherAsync(AssignTeacherSubjectRequest request, CancellationToken cancellationToken);
    Task<ParentDto> CreateParentAsync(CreateParentRequest request, CancellationToken cancellationToken);
    Task<StudentParentDto> LinkStudentParentAsync(LinkStudentParentRequest request, CancellationToken cancellationToken);
    Task<AttendanceDto> RecordAttendanceAsync(RecordAttendanceRequest request, CancellationToken cancellationToken);
    Task<ExamDto> CreateExamAsync(CreateExamRequest request, CancellationToken cancellationToken);
    Task<MarksDto> RecordMarksAsync(RecordMarksRequest request, CancellationToken cancellationToken);
    Task<FeeTypeDto> CreateFeeTypeAsync(CreateFeeTypeRequest request, CancellationToken cancellationToken);
    Task<FeeDto> CreateFeeAsync(CreateFeeRequest request, CancellationToken cancellationToken);
    Task<PaymentDto> RecordPaymentAsync(RecordPaymentRequest request, CancellationToken cancellationToken);
    Task<AdmissionApplicationDto> CreateAdmissionApplicationAsync(CreateAdmissionApplicationRequest request, CancellationToken cancellationToken);
    Task<AdmissionApplicationDto> UpdateAdmissionStatusAsync(int id, UpdateAdmissionStatusRequest request, CancellationToken cancellationToken);
    Task<TransportRouteDto> CreateTransportRouteAsync(CreateTransportRouteRequest request, CancellationToken cancellationToken);
    Task<TransportDriverDto> CreateTransportDriverAsync(CreateTransportDriverRequest request, CancellationToken cancellationToken);
    Task<TransportVehicleDto> CreateTransportVehicleAsync(CreateTransportVehicleRequest request, CancellationToken cancellationToken);
    Task<StudentTransportAssignmentDto> AssignStudentTransportAsync(AssignStudentTransportRequest request, CancellationToken cancellationToken);
    Task<CommunicationMessageDto> CreateCommunicationMessageAsync(CreateCommunicationMessageRequest request, CancellationToken cancellationToken);
    Task<CommunicationMessageDto> SendCommunicationMessageAsync(int id, CancellationToken cancellationToken);
    Task<LibraryBookDto> CreateLibraryBookAsync(CreateLibraryBookRequest request, CancellationToken cancellationToken);
    Task<LibraryLoanDto> RecordLibraryLoanAsync(RecordLibraryLoanRequest request, CancellationToken cancellationToken);
    Task<LibraryLoanDto> ReturnLibraryLoanAsync(int id, ReturnLibraryLoanRequest request, CancellationToken cancellationToken);
    Task<NoticeEventDto> CreateNoticeEventAsync(CreateNoticeEventRequest request, CancellationToken cancellationToken);
    Task<NoticeEventDto> UpdateNoticeStatusAsync(int id, UpdateNoticeStatusRequest request, CancellationToken cancellationToken);
    Task<AssignmentDto> CreateAssignmentAsync(CreateAssignmentRequest request, CancellationToken cancellationToken);
    Task<IReadOnlyCollection<int>> GetAssignmentRecipientStudentIdsAsync(int assignmentId, CancellationToken cancellationToken);
    Task<AssignmentSubmissionDto> CreateAssignmentSubmissionAsync(CreateAssignmentSubmissionRequest request, CancellationToken cancellationToken);
    Task<AssetDto> CreateAssetAsync(CreateAssetRequest request, CancellationToken cancellationToken);
    Task<AssetCategoryDto> CreateAssetCategoryAsync(CreateAssetCategoryRequest request, CancellationToken cancellationToken);
    Task<AssetLocationDto> CreateAssetLocationAsync(CreateAssetLocationRequest request, CancellationToken cancellationToken);
    Task<AssetAssignmentDto> CreateAssetAssignmentAsync(CreateAssetAssignmentRequest request, CancellationToken cancellationToken);
    Task<AssetMaintenanceDto> CreateAssetMaintenanceAsync(CreateAssetMaintenanceRequest request, CancellationToken cancellationToken);
    Task<AssetDocumentDto> CreateAssetDocumentAsync(CreateAssetDocumentRequest request, CancellationToken cancellationToken);
    Task<ProcurementVendorDto> CreateProcurementVendorAsync(CreateProcurementVendorRequest request, CancellationToken cancellationToken);
    Task<ProcurementRequestDto> CreateProcurementRequestAsync(CreateProcurementRequestRequest request, CancellationToken cancellationToken);
    Task<PurchaseOrderDto> CreatePurchaseOrderAsync(CreatePurchaseOrderRequest request, CancellationToken cancellationToken);
    Task<PurchaseOrderItemDto> CreatePurchaseOrderItemAsync(CreatePurchaseOrderItemRequest request, CancellationToken cancellationToken);
    Task<PaymentDto> SettleFeeAsync(int id, SettleFeeRequest request, CancellationToken cancellationToken);
    Task<IReadOnlyCollection<WorkflowInstanceDto>> GetWorkflowInstancesAsync(CancellationToken cancellationToken);
    Task<WorkflowInstanceDto> GetWorkflowInstanceAsync(int id, CancellationToken cancellationToken);
    Task<WorkflowInstanceDto> CreateWorkflowAsync(CreateWorkflowRequest request, CancellationToken cancellationToken);
    Task<WorkflowInstanceDto> TransitionWorkflowAsync(int id, TransitionWorkflowRequest request, CancellationToken cancellationToken);
}
