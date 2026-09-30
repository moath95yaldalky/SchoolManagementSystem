using Microsoft.Extensions.Options;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Education;
using SchoolManagementSystem.Infrastructure.Caching;

namespace SchoolManagementSystem.Infrastructure.Services;

internal sealed class CachedEducationService(
    EducationService inner,
    ISchoolCache cache,
    IOptions<SchoolCacheOptions> cacheOptions) : IEducationService
{
    private TimeSpan ReferenceDataTtl => TimeSpan.FromMinutes(Math.Max(1, cacheOptions.Value.ReferenceDataMinutes));

    public Task<EducationReferenceDataDto> GetReferenceDataAsync(CancellationToken cancellationToken)
    {
        return cache.GetOrCreateAsync(
            SchoolCacheKeys.EducationReferenceData,
            inner.GetReferenceDataAsync,
            ReferenceDataTtl,
            cancellationToken);
    }

    public Task<AcademicYearDto> CreateAcademicYearAsync(CreateAcademicYearRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAcademicYearAsync(request, token), cancellationToken);
    }

    public Task<RoomDto> CreateRoomAsync(CreateRoomRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateRoomAsync(request, token), cancellationToken);
    }

    public Task<SchoolClassDto> CreateClassAsync(CreateClassRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateClassAsync(request, token), cancellationToken);
    }

    public Task<SectionDto> CreateSectionAsync(CreateSectionRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateSectionAsync(request, token), cancellationToken);
    }

    public Task<SubjectDto> CreateSubjectAsync(CreateSubjectRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateSubjectAsync(request, token), cancellationToken);
    }

    public Task<TeacherDto> CreateTeacherAsync(CreateTeacherRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateTeacherAsync(request, token), cancellationToken);
    }

    public Task<ClassSubjectDto> AssignSubjectToClassAsync(AssignClassSubjectRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.AssignSubjectToClassAsync(request, token), cancellationToken);
    }

    public Task<TeacherSubjectDto> AssignSubjectToTeacherAsync(AssignTeacherSubjectRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.AssignSubjectToTeacherAsync(request, token), cancellationToken);
    }

    public Task<ParentDto> CreateParentAsync(CreateParentRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateParentAsync(request, token), cancellationToken);
    }

    public Task<StudentParentDto> LinkStudentParentAsync(LinkStudentParentRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.LinkStudentParentAsync(request, token), cancellationToken);
    }

    public Task<AttendanceDto> RecordAttendanceAsync(RecordAttendanceRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.RecordAttendanceAsync(request, token), cancellationToken);
    }

    public Task<ExamDto> CreateExamAsync(CreateExamRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateExamAsync(request, token), cancellationToken);
    }

    public Task<MarksDto> RecordMarksAsync(RecordMarksRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.RecordMarksAsync(request, token), cancellationToken);
    }

    public Task<FeeTypeDto> CreateFeeTypeAsync(CreateFeeTypeRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateFeeTypeAsync(request, token), cancellationToken);
    }

    public Task<FeeDto> CreateFeeAsync(CreateFeeRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateFeeAsync(request, token), cancellationToken);
    }

    public Task<PaymentDto> RecordPaymentAsync(RecordPaymentRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.RecordPaymentAsync(request, token), cancellationToken);
    }

    public Task<PaymentDto> SettleFeeAsync(int id, SettleFeeRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.SettleFeeAsync(id, request, token), cancellationToken);
    }

    public Task<AdmissionApplicationDto> CreateAdmissionApplicationAsync(CreateAdmissionApplicationRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAdmissionApplicationAsync(request, token), cancellationToken);
    }

    public Task<AdmissionApplicationDto> UpdateAdmissionStatusAsync(int id, UpdateAdmissionStatusRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.UpdateAdmissionStatusAsync(id, request, token), cancellationToken);
    }

    public Task<TransportRouteDto> CreateTransportRouteAsync(CreateTransportRouteRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateTransportRouteAsync(request, token), cancellationToken);
    }

    public Task<TransportDriverDto> CreateTransportDriverAsync(CreateTransportDriverRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateTransportDriverAsync(request, token), cancellationToken);
    }

    public Task<TransportVehicleDto> CreateTransportVehicleAsync(CreateTransportVehicleRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateTransportVehicleAsync(request, token), cancellationToken);
    }

    public Task<StudentTransportAssignmentDto> AssignStudentTransportAsync(AssignStudentTransportRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.AssignStudentTransportAsync(request, token), cancellationToken);
    }

    public Task<CommunicationMessageDto> CreateCommunicationMessageAsync(CreateCommunicationMessageRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateCommunicationMessageAsync(request, token), cancellationToken);
    }

    public Task<CommunicationMessageDto> SendCommunicationMessageAsync(int id, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.SendCommunicationMessageAsync(id, token), cancellationToken);
    }

    public Task<LibraryBookDto> CreateLibraryBookAsync(CreateLibraryBookRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateLibraryBookAsync(request, token), cancellationToken);
    }

    public Task<LibraryLoanDto> RecordLibraryLoanAsync(RecordLibraryLoanRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.RecordLibraryLoanAsync(request, token), cancellationToken);
    }

    public Task<LibraryLoanDto> ReturnLibraryLoanAsync(int id, ReturnLibraryLoanRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.ReturnLibraryLoanAsync(id, request, token), cancellationToken);
    }

    public Task<NoticeEventDto> CreateNoticeEventAsync(CreateNoticeEventRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateNoticeEventAsync(request, token), cancellationToken);
    }

    public Task<NoticeEventDto> UpdateNoticeStatusAsync(int id, UpdateNoticeStatusRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.UpdateNoticeStatusAsync(id, request, token), cancellationToken);
    }

    public Task<AssignmentDto> CreateAssignmentAsync(CreateAssignmentRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAssignmentAsync(request, token), cancellationToken);
    }

    public Task<IReadOnlyCollection<int>> GetAssignmentRecipientStudentIdsAsync(int assignmentId, CancellationToken cancellationToken)
    {
        return inner.GetAssignmentRecipientStudentIdsAsync(assignmentId, cancellationToken);
    }

    public Task<AssignmentSubmissionDto> CreateAssignmentSubmissionAsync(CreateAssignmentSubmissionRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAssignmentSubmissionAsync(request, token), cancellationToken);
    }

    public Task<AssetDto> CreateAssetAsync(CreateAssetRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAssetAsync(request, token), cancellationToken);
    }

    public Task<AssetCategoryDto> CreateAssetCategoryAsync(CreateAssetCategoryRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAssetCategoryAsync(request, token), cancellationToken);
    }

    public Task<AssetLocationDto> CreateAssetLocationAsync(CreateAssetLocationRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAssetLocationAsync(request, token), cancellationToken);
    }

    public Task<AssetAssignmentDto> CreateAssetAssignmentAsync(CreateAssetAssignmentRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAssetAssignmentAsync(request, token), cancellationToken);
    }

    public Task<AssetMaintenanceDto> CreateAssetMaintenanceAsync(CreateAssetMaintenanceRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAssetMaintenanceAsync(request, token), cancellationToken);
    }

    public Task<AssetDocumentDto> CreateAssetDocumentAsync(CreateAssetDocumentRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateAssetDocumentAsync(request, token), cancellationToken);
    }

    public Task<ProcurementVendorDto> CreateProcurementVendorAsync(CreateProcurementVendorRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateProcurementVendorAsync(request, token), cancellationToken);
    }

    public Task<ProcurementRequestDto> CreateProcurementRequestAsync(CreateProcurementRequestRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateProcurementRequestAsync(request, token), cancellationToken);
    }

    public Task<PurchaseOrderDto> CreatePurchaseOrderAsync(CreatePurchaseOrderRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreatePurchaseOrderAsync(request, token), cancellationToken);
    }

    public Task<PurchaseOrderItemDto> CreatePurchaseOrderItemAsync(CreatePurchaseOrderItemRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreatePurchaseOrderItemAsync(request, token), cancellationToken);
    }

    public Task<IReadOnlyCollection<WorkflowInstanceDto>> GetWorkflowInstancesAsync(CancellationToken cancellationToken)
    {
        return cache.GetOrCreateAsync(
            SchoolCacheKeys.WorkflowInstances,
            inner.GetWorkflowInstancesAsync,
            ReferenceDataTtl,
            cancellationToken);
    }

    public Task<WorkflowInstanceDto> GetWorkflowInstanceAsync(int id, CancellationToken cancellationToken)
    {
        return inner.GetWorkflowInstanceAsync(id, cancellationToken);
    }

    public Task<WorkflowInstanceDto> CreateWorkflowAsync(CreateWorkflowRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.CreateWorkflowAsync(request, token), cancellationToken);
    }

    public Task<WorkflowInstanceDto> TransitionWorkflowAsync(int id, TransitionWorkflowRequest request, CancellationToken cancellationToken)
    {
        return MutateAsync(token => inner.TransitionWorkflowAsync(id, request, token), cancellationToken);
    }

    private async Task<T> MutateAsync<T>(Func<CancellationToken, Task<T>> action, CancellationToken cancellationToken)
    {
        var result = await action(cancellationToken);
        await InvalidateReadModelsAsync(cancellationToken);
        return result;
    }

    private Task InvalidateReadModelsAsync(CancellationToken cancellationToken)
    {
        return cache.RemoveManyAsync(
            [
                SchoolCacheKeys.EducationReferenceData,
                SchoolCacheKeys.OperationsDashboard,
                SchoolCacheKeys.WorkflowInstances
            ],
            cancellationToken);
    }
}
