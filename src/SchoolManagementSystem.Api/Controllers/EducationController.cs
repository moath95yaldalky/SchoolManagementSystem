using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using SchoolManagementSystem.Api.Hubs;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Education;
using SchoolManagementSystem.Infrastructure.Authorization;

namespace SchoolManagementSystem.Api.Controllers;

[ApiController]
[Route("api/education")]
public sealed class EducationController(
    IEducationService educationService,
    IHubContext<StudentPortalHub> studentPortalHub) : ControllerBase
{
    [HttpGet("reference-data")]
    [Authorize(Policy = RbacPolicies.EducationReaders)]
    public async Task<ActionResult<EducationReferenceDataDto>> GetReferenceData(CancellationToken cancellationToken)
    {
        return Ok(await educationService.GetReferenceDataAsync(cancellationToken));
    }

    [HttpPost("academic-years")]
    [Authorize(Policy = RbacPolicies.AcademicWriters)]
    public Task<ActionResult<AcademicYearDto>> CreateAcademicYear(CreateAcademicYearRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateAcademicYearAsync(request, cancellationToken));
    }

    [HttpPost("rooms")]
    [Authorize(Policy = RbacPolicies.AcademicWriters)]
    public Task<ActionResult<RoomDto>> CreateRoom(CreateRoomRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateRoomAsync(request, cancellationToken));
    }

    [HttpPost("classes")]
    [Authorize(Policy = RbacPolicies.AcademicWriters)]
    public Task<ActionResult<SchoolClassDto>> CreateClass(CreateClassRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateClassAsync(request, cancellationToken));
    }

    [HttpPost("sections")]
    [Authorize(Policy = RbacPolicies.AcademicWriters)]
    public Task<ActionResult<SectionDto>> CreateSection(CreateSectionRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateSectionAsync(request, cancellationToken));
    }

    [HttpPost("subjects")]
    [Authorize(Policy = RbacPolicies.AcademicWriters)]
    public Task<ActionResult<SubjectDto>> CreateSubject(CreateSubjectRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateSubjectAsync(request, cancellationToken));
    }

    [HttpPost("teachers")]
    [Authorize(Policy = RbacPolicies.StaffWriters)]
    public Task<ActionResult<TeacherDto>> CreateTeacher(CreateTeacherRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateTeacherAsync(request, cancellationToken));
    }

    [HttpPost("class-subjects")]
    [Authorize(Policy = RbacPolicies.AcademicWriters)]
    public Task<ActionResult<ClassSubjectDto>> AssignSubjectToClass(AssignClassSubjectRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.AssignSubjectToClassAsync(request, cancellationToken));
    }

    [HttpPost("teacher-subjects")]
    [Authorize(Policy = RbacPolicies.StaffWriters)]
    public Task<ActionResult<TeacherSubjectDto>> AssignSubjectToTeacher(AssignTeacherSubjectRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.AssignSubjectToTeacherAsync(request, cancellationToken));
    }

    [HttpPost("parents")]
    [Authorize(Policy = RbacPolicies.StudentWriters)]
    public Task<ActionResult<ParentDto>> CreateParent(CreateParentRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateParentAsync(request, cancellationToken));
    }

    [HttpPost("student-parents")]
    [Authorize(Policy = RbacPolicies.StudentWriters)]
    public Task<ActionResult<StudentParentDto>> LinkStudentParent(LinkStudentParentRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.LinkStudentParentAsync(request, cancellationToken));
    }

    [HttpPost("attendance")]
    [Authorize(Policy = RbacPolicies.AttendanceWriters)]
    public Task<ActionResult<AttendanceDto>> RecordAttendance(RecordAttendanceRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.RecordAttendanceAsync(request, cancellationToken));
    }

    [HttpPost("exams")]
    [Authorize(Policy = RbacPolicies.ExaminationWriters)]
    public Task<ActionResult<ExamDto>> CreateExam(CreateExamRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateExamAsync(request, cancellationToken));
    }

    [HttpPost("marks")]
    [Authorize(Policy = RbacPolicies.ExaminationWriters)]
    public Task<ActionResult<MarksDto>> RecordMarks(RecordMarksRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.RecordMarksAsync(request, cancellationToken));
    }

    [HttpPost("fee-types")]
    [Authorize(Policy = RbacPolicies.FeeWriters)]
    public Task<ActionResult<FeeTypeDto>> CreateFeeType(CreateFeeTypeRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateFeeTypeAsync(request, cancellationToken));
    }

    [HttpPost("fees")]
    [Authorize(Policy = RbacPolicies.FeeWriters)]
    public Task<ActionResult<FeeDto>> CreateFee(CreateFeeRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateFeeAsync(request, cancellationToken));
    }

    [HttpPost("payments")]
    [Authorize(Policy = RbacPolicies.FeeWriters)]
    public Task<ActionResult<PaymentDto>> RecordPayment(RecordPaymentRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.RecordPaymentAsync(request, cancellationToken));
    }

    [HttpPost("fees/{id:int}/settle")]
    [Authorize(Policy = RbacPolicies.FeeWriters)]
    public Task<ActionResult<PaymentDto>> SettleFee(int id, SettleFeeRequest request, CancellationToken cancellationToken)
    {
        return OkResult(() => educationService.SettleFeeAsync(id, request, cancellationToken));
    }

    [HttpPost("admission-applications")]
    [Authorize(Policy = RbacPolicies.AdmissionWriters)]
    public Task<ActionResult<AdmissionApplicationDto>> CreateAdmissionApplication(CreateAdmissionApplicationRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateAdmissionApplicationAsync(request, cancellationToken));
    }

    [HttpPatch("admission-applications/{id:int}/status")]
    [Authorize(Policy = RbacPolicies.AdmissionWriters)]
    public Task<ActionResult<AdmissionApplicationDto>> UpdateAdmissionStatus(int id, UpdateAdmissionStatusRequest request, CancellationToken cancellationToken)
    {
        return OkResult(() => educationService.UpdateAdmissionStatusAsync(id, request, cancellationToken));
    }

    [HttpPost("transport-routes")]
    [Authorize(Policy = RbacPolicies.TransportWriters)]
    public Task<ActionResult<TransportRouteDto>> CreateTransportRoute(CreateTransportRouteRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateTransportRouteAsync(request, cancellationToken));
    }

    [HttpPost("transport-drivers")]
    [Authorize(Policy = RbacPolicies.TransportWriters)]
    public Task<ActionResult<TransportDriverDto>> CreateTransportDriver(CreateTransportDriverRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateTransportDriverAsync(request, cancellationToken));
    }

    [HttpPost("transport-vehicles")]
    [Authorize(Policy = RbacPolicies.TransportWriters)]
    public Task<ActionResult<TransportVehicleDto>> CreateTransportVehicle(CreateTransportVehicleRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateTransportVehicleAsync(request, cancellationToken));
    }

    [HttpPost("student-transport")]
    [Authorize(Policy = RbacPolicies.TransportWriters)]
    public Task<ActionResult<StudentTransportAssignmentDto>> AssignStudentTransport(AssignStudentTransportRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.AssignStudentTransportAsync(request, cancellationToken));
    }

    [HttpPost("communication-messages")]
    [Authorize(Policy = RbacPolicies.CommunicationWriters)]
    public Task<ActionResult<CommunicationMessageDto>> CreateCommunicationMessage(CreateCommunicationMessageRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateCommunicationMessageAsync(request, cancellationToken));
    }

    [HttpPost("communication-messages/{id:int}/send")]
    [Authorize(Policy = RbacPolicies.CommunicationWriters)]
    public Task<ActionResult<CommunicationMessageDto>> SendCommunicationMessage(int id, CancellationToken cancellationToken)
    {
        return OkResult(() => educationService.SendCommunicationMessageAsync(id, cancellationToken));
    }

    [HttpPost("library-books")]
    [Authorize(Policy = RbacPolicies.LibraryWriters)]
    public Task<ActionResult<LibraryBookDto>> CreateLibraryBook(CreateLibraryBookRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateLibraryBookAsync(request, cancellationToken));
    }

    [HttpPost("library-loans")]
    [Authorize(Policy = RbacPolicies.LibraryWriters)]
    public Task<ActionResult<LibraryLoanDto>> RecordLibraryLoan(RecordLibraryLoanRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.RecordLibraryLoanAsync(request, cancellationToken));
    }

    [HttpPost("library-loans/{id:int}/return")]
    [Authorize(Policy = RbacPolicies.LibraryWriters)]
    public Task<ActionResult<LibraryLoanDto>> ReturnLibraryLoan(int id, ReturnLibraryLoanRequest request, CancellationToken cancellationToken)
    {
        return OkResult(() => educationService.ReturnLibraryLoanAsync(id, request, cancellationToken));
    }

    [HttpPost("notice-events")]
    [Authorize(Policy = RbacPolicies.NoticeWriters)]
    public Task<ActionResult<NoticeEventDto>> CreateNoticeEvent(CreateNoticeEventRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateNoticeEventAsync(request, cancellationToken));
    }

    [HttpPost("assignments")]
    [Authorize(Policy = RbacPolicies.AssignmentWriters)]
    public async Task<ActionResult<AssignmentDto>> CreateAssignment(CreateAssignmentRequest request, CancellationToken cancellationToken)
    {
        try
        {
            var assignment = await educationService.CreateAssignmentAsync(request, cancellationToken);
            var studentIds = await educationService.GetAssignmentRecipientStudentIdsAsync(assignment.Id, cancellationToken);

            foreach (var studentId in studentIds)
            {
                await studentPortalHub.Clients
                    .Group(StudentPortalHub.StudentGroup(studentId))
                    .SendAsync("StudentAssignmentCreated", assignment, cancellationToken);
            }

            return Created(string.Empty, assignment);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPost("assignment-submissions")]
    [Authorize(Policy = RbacPolicies.AssignmentWriters)]
    public Task<ActionResult<AssignmentSubmissionDto>> CreateAssignmentSubmission(CreateAssignmentSubmissionRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateAssignmentSubmissionAsync(request, cancellationToken));
    }

    [HttpPost("assets")]
    [Authorize(Policy = RbacPolicies.AssetWriters)]
    public Task<ActionResult<AssetDto>> CreateAsset(CreateAssetRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateAssetAsync(request, cancellationToken));
    }

    [HttpPost("asset-categories")]
    [Authorize(Policy = RbacPolicies.AssetWriters)]
    public Task<ActionResult<AssetCategoryDto>> CreateAssetCategory(CreateAssetCategoryRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateAssetCategoryAsync(request, cancellationToken));
    }

    [HttpPost("asset-locations")]
    [Authorize(Policy = RbacPolicies.AssetWriters)]
    public Task<ActionResult<AssetLocationDto>> CreateAssetLocation(CreateAssetLocationRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateAssetLocationAsync(request, cancellationToken));
    }

    [HttpPost("asset-assignments")]
    [Authorize(Policy = RbacPolicies.AssetWriters)]
    public Task<ActionResult<AssetAssignmentDto>> CreateAssetAssignment(CreateAssetAssignmentRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateAssetAssignmentAsync(request, cancellationToken));
    }

    [HttpPost("asset-maintenance")]
    [Authorize(Policy = RbacPolicies.AssetWriters)]
    public Task<ActionResult<AssetMaintenanceDto>> CreateAssetMaintenance(CreateAssetMaintenanceRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateAssetMaintenanceAsync(request, cancellationToken));
    }

    [HttpPost("asset-documents")]
    [Authorize(Policy = RbacPolicies.AssetWriters)]
    public Task<ActionResult<AssetDocumentDto>> CreateAssetDocument(CreateAssetDocumentRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateAssetDocumentAsync(request, cancellationToken));
    }

    [HttpPost("procurement-vendors")]
    [Authorize(Policy = RbacPolicies.ProcurementWriters)]
    public Task<ActionResult<ProcurementVendorDto>> CreateProcurementVendor(CreateProcurementVendorRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateProcurementVendorAsync(request, cancellationToken));
    }

    [HttpPost("procurement-requests")]
    [Authorize(Policy = RbacPolicies.ProcurementWriters)]
    public Task<ActionResult<ProcurementRequestDto>> CreateProcurementRequest(CreateProcurementRequestRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateProcurementRequestAsync(request, cancellationToken));
    }

    [HttpPost("purchase-orders")]
    [Authorize(Policy = RbacPolicies.ProcurementWriters)]
    public Task<ActionResult<PurchaseOrderDto>> CreatePurchaseOrder(CreatePurchaseOrderRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreatePurchaseOrderAsync(request, cancellationToken));
    }

    [HttpPost("purchase-order-items")]
    [Authorize(Policy = RbacPolicies.ProcurementWriters)]
    public Task<ActionResult<PurchaseOrderItemDto>> CreatePurchaseOrderItem(CreatePurchaseOrderItemRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreatePurchaseOrderItemAsync(request, cancellationToken));
    }

    [HttpPatch("notice-events/{id:int}/status")]
    [Authorize(Policy = RbacPolicies.NoticeWriters)]
    public Task<ActionResult<NoticeEventDto>> UpdateNoticeStatus(int id, UpdateNoticeStatusRequest request, CancellationToken cancellationToken)
    {
        return OkResult(() => educationService.UpdateNoticeStatusAsync(id, request, cancellationToken));
    }

    [HttpGet("workflows")]
    [Authorize(Policy = RbacPolicies.WorkflowReaders)]
    public async Task<ActionResult<IReadOnlyCollection<WorkflowInstanceDto>>> GetWorkflows(CancellationToken cancellationToken)
    {
        return Ok(await educationService.GetWorkflowInstancesAsync(cancellationToken));
    }

    [HttpGet("workflows/{id:int}")]
    [Authorize(Policy = RbacPolicies.WorkflowReaders)]
    public Task<ActionResult<WorkflowInstanceDto>> GetWorkflow(int id, CancellationToken cancellationToken)
    {
        return OkResult(() => educationService.GetWorkflowInstanceAsync(id, cancellationToken));
    }

    [HttpPost("workflows")]
    [Authorize(Policy = RbacPolicies.WorkflowWriters)]
    public Task<ActionResult<WorkflowInstanceDto>> CreateWorkflow(CreateWorkflowRequest request, CancellationToken cancellationToken)
    {
        return CreatedResult(() => educationService.CreateWorkflowAsync(request, cancellationToken));
    }

    [HttpPatch("workflows/{id:int}/transition")]
    [Authorize(Policy = RbacPolicies.WorkflowWriters)]
    public Task<ActionResult<WorkflowInstanceDto>> TransitionWorkflow(int id, TransitionWorkflowRequest request, CancellationToken cancellationToken)
    {
        return OkResult(() => educationService.TransitionWorkflowAsync(id, request, cancellationToken));
    }

    private async Task<ActionResult<T>> CreatedResult<T>(Func<Task<T>> action)
    {
        try
        {
            var result = await action();
            return Created(string.Empty, result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    private async Task<ActionResult<T>> OkResult<T>(Func<Task<T>> action)
    {
        try
        {
            return Ok(await action());
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
