using Microsoft.EntityFrameworkCore;
using SchoolManagementSystem.Application.Abstractions;
using SchoolManagementSystem.Application.Education;
using SchoolManagementSystem.Domain.Entities;
using SchoolManagementSystem.Infrastructure.Persistence;

namespace SchoolManagementSystem.Infrastructure.Services;

public sealed class EducationService(
    SchoolReadDbContext readDbContext,
    SchoolWriteDbContext writeDbContext) : IEducationService
{
    public async Task<EducationReferenceDataDto> GetReferenceDataAsync(CancellationToken cancellationToken)
    {
        var academicYears = await readDbContext.AcademicYears
            .OrderByDescending(item => item.StartDate)
            .Select(item => new AcademicYearDto(item.Id, item.Name, item.StartDate, item.EndDate, item.IsCurrent))
            .ToListAsync(cancellationToken);

        var rooms = await readDbContext.Rooms
            .OrderBy(item => item.RoomNumber)
            .Select(item => new RoomDto(item.Id, item.RoomNumber, item.Name, item.Location, item.Capacity))
            .ToListAsync(cancellationToken);

        var classes = await readDbContext.Classes
            .Include(item => item.AcademicYear)
            .OrderBy(item => item.Name)
            .Select(item => new SchoolClassDto(
                item.Id,
                item.Name,
                item.Description,
                item.AcademicYearId,
                item.AcademicYear == null ? string.Empty : item.AcademicYear.Name))
            .ToListAsync(cancellationToken);

        var sections = await readDbContext.Sections
            .Include(item => item.Class)
            .Include(item => item.Room)
            .OrderBy(item => item.Class!.Name)
            .ThenBy(item => item.Name)
            .Select(item => new SectionDto(
                item.Id,
                item.ClassId,
                item.Class == null ? string.Empty : item.Class.Name,
                item.Name,
                item.Capacity,
                item.RoomId,
                item.Room == null ? string.Empty : item.Room.Name,
                item.Students.Count))
            .ToListAsync(cancellationToken);

        var subjects = await readDbContext.Subjects
            .OrderBy(item => item.Code)
            .Select(item => new SubjectDto(item.Id, item.Name, item.Code, item.Description, item.IsActive))
            .ToListAsync(cancellationToken);

        var teachers = await readDbContext.Teachers
            .OrderBy(item => item.LastName)
            .ThenBy(item => item.FirstName)
            .Select(item => new TeacherDto(
                item.Id,
                item.EmployeeNo,
                item.FirstName,
                item.LastName,
                item.FirstName + " " + item.LastName,
                item.Email,
                item.Phone,
                item.Qualification))
            .ToListAsync(cancellationToken);

        var parents = await readDbContext.Parents
            .OrderBy(item => item.LastName)
            .ThenBy(item => item.FirstName)
            .Select(item => new ParentDto(
                item.Id,
                item.FirstName,
                item.LastName,
                item.FirstName + " " + item.LastName,
                item.Email,
                item.Phone,
                item.Address))
            .ToListAsync(cancellationToken);

        var feeTypes = await readDbContext.FeeTypes
            .OrderBy(item => item.Name)
            .Select(item => new FeeTypeDto(item.Id, item.Name, item.Description))
            .ToListAsync(cancellationToken);

        var exams = await readDbContext.Exams
            .Include(item => item.Class)
            .OrderByDescending(item => item.ExamDate)
            .Select(item => new ExamDto(
                item.Id,
                item.Name,
                item.ClassId,
                item.Class == null ? string.Empty : item.Class.Name,
                item.ExamDate,
                item.TotalMarks))
            .ToListAsync(cancellationToken);

        var fees = await readDbContext.Fees
            .Include(item => item.Student)
            .Include(item => item.FeeType)
            .OrderByDescending(item => item.DueDate)
            .Select(item => new FeeDto(
                item.Id,
                item.StudentId,
                item.Student == null ? string.Empty : item.Student.FirstName + " " + item.Student.LastName,
                item.FeeTypeId,
                item.FeeType == null ? string.Empty : item.FeeType.Name,
                item.Amount,
                item.DueDate,
                item.Status))
            .ToListAsync(cancellationToken);

        var admissionApplications = await readDbContext.AdmissionApplications
            .Include(item => item.AppliedClass)
            .OrderByDescending(item => item.ApplicationDate)
            .Select(item => new AdmissionApplicationDto(
                item.Id,
                item.ApplicationNo,
                item.ApplicantName,
                item.GuardianName,
                item.Email,
                item.Phone,
                item.AppliedClassId,
                item.AppliedClass == null ? string.Empty : item.AppliedClass.Name,
                item.ApplicationDate,
                item.Status,
                item.Notes))
            .ToListAsync(cancellationToken);

        var attendances = await readDbContext.Attendances
            .Include(item => item.Student)
            .OrderByDescending(item => item.Date)
            .Select(item => new AttendanceDto(
                item.Id,
                item.StudentId,
                item.Student == null ? string.Empty : item.Student.FirstName + " " + item.Student.LastName,
                item.Date,
                item.Status,
                item.Remarks))
            .ToListAsync(cancellationToken);

        var marks = await readDbContext.Marks
            .Include(item => item.Student)
            .Include(item => item.Exam)
            .OrderByDescending(item => item.Id)
            .Select(item => new MarksDto(
                item.Id,
                item.StudentId,
                item.Student == null ? string.Empty : item.Student.FirstName + " " + item.Student.LastName,
                item.ExamId,
                item.Exam == null ? string.Empty : item.Exam.Name,
                item.ObtainedMarks,
                item.Grade))
            .ToListAsync(cancellationToken);

        var payments = await readDbContext.Payments
            .OrderByDescending(item => item.PaymentDate)
            .Select(item => new PaymentDto(
                item.Id,
                item.FeeId,
                item.Amount,
                item.PaymentDate,
                item.Mode,
                item.TransactionId,
                item.ReceiptNo))
            .ToListAsync(cancellationToken);

        var transportRoutes = await readDbContext.TransportRoutes
            .Include(item => item.Vehicle)
            .Include(item => item.Driver)
            .OrderBy(item => item.RouteCode)
            .Select(item => new TransportRouteDto(
                item.Id,
                item.RouteCode,
                item.Name,
                item.Vehicle == null ? item.VehicleNo : item.Vehicle.VehicleNo,
                item.Driver == null ? item.DriverName : item.Driver.FullName,
                item.Driver == null ? item.DriverPhone : item.Driver.Phone,
                item.Capacity,
                item.Status,
                item.StudentAssignments.Count))
            .ToListAsync(cancellationToken);

        var transportAssignments = await readDbContext.StudentTransportAssignments
            .Include(item => item.Student)
            .Include(item => item.TransportRoute)
            .OrderBy(item => item.TransportRoute!.RouteCode)
            .ThenBy(item => item.Student!.LastName)
            .Select(item => new StudentTransportAssignmentDto(
                item.Id,
                item.StudentId,
                item.Student == null ? string.Empty : item.Student.FirstName + " " + item.Student.LastName,
                item.TransportRouteId,
                item.TransportRoute == null ? string.Empty : item.TransportRoute.Name,
                item.PickupPoint,
                item.DropoffPoint,
                item.FeeAmount,
                item.StartDate,
                item.Status))
            .ToListAsync(cancellationToken);

        var transportDrivers = await readDbContext.TransportDrivers
            .OrderBy(item => item.FullName)
            .Select(item => new TransportDriverDto(
                item.Id,
                item.FullName,
                item.Phone,
                item.LicenseNo,
                item.LicenseExpiry,
                item.Status))
            .ToListAsync(cancellationToken);

        var transportVehicles = await readDbContext.TransportVehicles
            .OrderBy(item => item.VehicleNo)
            .Select(item => new TransportVehicleDto(
                item.Id,
                item.VehicleNo,
                item.PlateNo,
                item.Model,
                item.Capacity,
                item.Status))
            .ToListAsync(cancellationToken);

        var communicationMessages = await readDbContext.CommunicationMessages
            .OrderByDescending(item => item.ScheduledAt)
            .Select(item => new CommunicationMessageDto(
                item.Id,
                item.CreatedByUserId,
                item.CreatedByUser == null ? null : item.CreatedByUser.Name,
                item.ClassId,
                item.Class == null ? null : item.Class.Name,
                item.SectionId,
                item.Section == null ? null : item.Section.Name,
                item.TransportRouteId,
                item.TransportRoute == null ? null : item.TransportRoute.Name,
                item.Channel,
                item.Audience,
                item.Subject,
                item.Body,
                item.RecipientCount,
                item.Status,
                item.ScheduledAt,
                item.SentAt,
                item.Recipients
                    .OrderBy(recipient => recipient.Id)
                    .Select(recipient => new CommunicationMessageRecipientDto(
                        recipient.Id,
                        recipient.StudentId,
                        recipient.Student == null ? null : recipient.Student.FirstName + " " + recipient.Student.LastName,
                        recipient.ParentId,
                        recipient.Parent == null ? null : recipient.Parent.FirstName + " " + recipient.Parent.LastName,
                        recipient.TeacherId,
                        recipient.Teacher == null ? null : recipient.Teacher.FirstName + " " + recipient.Teacher.LastName,
                        recipient.UserId,
                        recipient.User == null ? null : recipient.User.Name,
                        recipient.RecipientName,
                        recipient.RecipientEmail,
                        recipient.RecipientPhone,
                        recipient.DeliveryStatus,
                        recipient.DeliveredAt))
                    .ToList()))
            .ToListAsync(cancellationToken);

        var libraryBooks = await readDbContext.LibraryBooks
            .OrderBy(item => item.Title)
            .Select(item => new LibraryBookDto(
                item.Id,
                item.Isbn,
                item.Title,
                item.Author,
                item.Category,
                item.CopiesTotal,
                item.CopiesAvailable,
                item.Status))
            .ToListAsync(cancellationToken);

        var libraryLoans = await readDbContext.LibraryLoans
            .Include(item => item.Book)
            .Include(item => item.Student)
            .OrderByDescending(item => item.IssueDate)
            .Select(item => new LibraryLoanDto(
                item.Id,
                item.BookId,
                item.Book == null ? string.Empty : item.Book.Title,
                item.StudentId,
                item.Student == null ? string.Empty : item.Student.FirstName + " " + item.Student.LastName,
                item.IssueDate,
                item.DueDate,
                item.ReturnDate,
                item.Status))
            .ToListAsync(cancellationToken);

        var noticeEvents = await readDbContext.NoticeEvents
            .OrderByDescending(item => item.StartDate)
            .Select(item => new NoticeEventDto(
                item.Id,
                item.CreatedByUserId,
                item.CreatedByUser == null ? null : item.CreatedByUser.Name,
                item.ClassId,
                item.Class == null ? null : item.Class.Name,
                item.SectionId,
                item.Section == null ? null : item.Section.Name,
                item.Title,
                item.Category,
                item.Audience,
                item.StartDate,
                item.EndDate,
                item.Status,
                item.Description))
            .ToListAsync(cancellationToken);

        var assignments = await readDbContext.Assignments
            .Include(item => item.Class)
            .Include(item => item.Section)
            .Include(item => item.Subject)
            .Include(item => item.Teacher)
            .Include(item => item.Submissions)
            .OrderByDescending(item => item.DueDate)
            .Select(item => new AssignmentDto(
                item.Id,
                item.AssignmentNo,
                item.Title,
                item.Description,
                item.ClassId,
                item.Class == null ? string.Empty : item.Class.Name,
                item.SectionId,
                item.Section == null ? null : item.Section.Name,
                item.SubjectId,
                item.Subject == null ? string.Empty : item.Subject.Name,
                item.TeacherId,
                item.Teacher == null ? null : item.Teacher.FirstName + " " + item.Teacher.LastName,
                item.AssignedDate,
                item.DueDate,
                item.TotalMarks,
                item.Status,
                item.Submissions.Count))
            .ToListAsync(cancellationToken);

        var assignmentSubmissions = await readDbContext.AssignmentSubmissions
            .Include(item => item.Assignment)
            .Include(item => item.Student)
            .OrderByDescending(item => item.SubmittedAt)
            .Select(item => new AssignmentSubmissionDto(
                item.Id,
                item.AssignmentId,
                item.Assignment == null ? string.Empty : item.Assignment.Title,
                item.StudentId,
                item.Student == null ? string.Empty : item.Student.FirstName + " " + item.Student.LastName,
                item.SubmittedAt,
                item.Status,
                item.ObtainedMarks,
                item.Feedback))
            .ToListAsync(cancellationToken);

        var assets = await readDbContext.Assets
            .Include(item => item.CategoryRecord)
            .Include(item => item.LocationRecord)
            .Include(item => item.Assignments)
            .OrderBy(item => item.AssetCode)
            .Select(item => new AssetDto(
                item.Id,
                item.AssetCode,
                item.Name,
                item.CategoryRecord == null ? item.Category : item.CategoryRecord.Name,
                item.Brand,
                item.Model,
                item.SerialNumber,
                item.LocationRecord == null ? item.Location : item.LocationRecord.Name,
                item.Assignments
                    .Where(assignment => assignment.ReturnedAt == null)
                    .OrderByDescending(assignment => assignment.AssignedAt)
                    .Select(assignment => assignment.AssignedTo)
                    .FirstOrDefault() ?? item.AssignedTo,
                item.Status,
                item.Condition,
                item.PurchaseDate,
                item.PurchaseCost,
                item.CurrentValue,
                item.WarrantyExpiry,
                item.NextMaintenanceDate,
                item.Supplier,
                item.Notes))
            .ToListAsync(cancellationToken);

        var assetCategories = await readDbContext.AssetCategories
            .OrderBy(item => item.Name)
            .Select(item => new AssetCategoryDto(
                item.Id,
                item.Name,
                item.Description,
                item.DepreciationRate,
                item.MaintenanceCycleDays))
            .ToListAsync(cancellationToken);

        var assetLocations = await readDbContext.AssetLocations
            .Include(item => item.ResponsiblePersonUser)
            .OrderBy(item => item.Name)
            .Select(item => new AssetLocationDto(
                item.Id,
                item.Name,
                item.LocationType,
                item.Building,
                item.Floor,
                item.RoomNumber,
                item.ResponsiblePersonId,
                item.ResponsiblePersonUser == null ? null : item.ResponsiblePersonUser.Name,
                item.ResponsiblePerson))
            .ToListAsync(cancellationToken);

        var assetAssignments = await readDbContext.AssetAssignments
            .Include(item => item.Asset)
            .Include(item => item.Location)
            .OrderByDescending(item => item.AssignedAt)
            .Select(item => new AssetAssignmentDto(
                item.Id,
                item.AssetId,
                item.Asset == null ? string.Empty : item.Asset.AssetCode,
                item.Asset == null ? string.Empty : item.Asset.Name,
                item.AssigneeType,
                item.AssignedToId,
                item.AssignedTo,
                item.LocationId,
                item.Location == null ? null : item.Location.Name,
                item.AssignedBy,
                item.AssignedAt,
                item.ExpectedReturnAt,
                item.ReturnedAt,
                item.ReturnCondition))
            .ToListAsync(cancellationToken);

        var assetMaintenanceRecords = await readDbContext.AssetMaintenanceRecords
            .Include(item => item.Asset)
            .OrderByDescending(item => item.ReportedAt)
            .Select(item => new AssetMaintenanceDto(
                item.Id,
                item.AssetId,
                item.Asset == null ? string.Empty : item.Asset.AssetCode,
                item.Asset == null ? string.Empty : item.Asset.Name,
                item.IssueTitle,
                item.IssueDescription,
                item.Priority,
                item.Status,
                item.ReportedAt,
                item.StartedAt,
                item.CompletedAt,
                item.ActualCost))
            .ToListAsync(cancellationToken);

        var assetDocuments = await readDbContext.AssetDocuments
            .Include(item => item.Asset)
            .OrderByDescending(item => item.UploadedAt)
            .Select(item => new AssetDocumentDto(
                item.Id,
                item.AssetId,
                item.Asset == null ? string.Empty : item.Asset.AssetCode,
                item.Asset == null ? string.Empty : item.Asset.Name,
                item.DocumentType,
                item.FileName,
                item.FileUrl,
                item.UploadedBy,
                item.UploadedAt))
            .ToListAsync(cancellationToken);

        var procurementVendors = await readDbContext.ProcurementVendors
            .OrderBy(item => item.Name)
            .Select(item => new ProcurementVendorDto(
                item.Id,
                item.Name,
                item.ContactPerson,
                item.Email,
                item.Phone,
                item.Address,
                item.Status))
            .ToListAsync(cancellationToken);

        var procurementRequests = await readDbContext.ProcurementRequests
            .Include(item => item.Vendor)
            .Include(item => item.AssetCategory)
            .Include(item => item.Asset)
            .OrderByDescending(item => item.RequestedDate)
            .Select(item => new ProcurementRequestDto(
                item.Id,
                item.RequestNumber,
                item.Title,
                item.Description,
                item.RequestedBy,
                item.RequestedDate,
                item.RequiredByDate,
                item.Priority,
                item.Status,
                item.EstimatedCost,
                item.VendorId,
                item.Vendor == null ? null : item.Vendor.Name,
                item.AssetCategoryId,
                item.AssetCategory == null ? null : item.AssetCategory.Name,
                item.AssetId,
                item.Asset == null ? null : item.Asset.Name,
                item.ApprovedBy,
                item.ApprovedDate))
            .ToListAsync(cancellationToken);

        var purchaseOrders = await readDbContext.PurchaseOrders
            .Include(item => item.ProcurementRequest)
            .Include(item => item.Vendor)
            .Include(item => item.Items)
            .OrderByDescending(item => item.OrderDate)
            .Select(item => new PurchaseOrderDto(
                item.Id,
                item.OrderNumber,
                item.ProcurementRequestId,
                item.ProcurementRequest == null ? string.Empty : item.ProcurementRequest.Title,
                item.VendorId,
                item.Vendor == null ? string.Empty : item.Vendor.Name,
                item.OrderDate,
                item.ExpectedDeliveryDate,
                item.Status,
                item.TotalAmount,
                item.Notes,
                item.Items.Count))
            .ToListAsync(cancellationToken);

        var purchaseOrderItems = await readDbContext.PurchaseOrderItems
            .Include(item => item.PurchaseOrder)
            .OrderByDescending(item => item.Id)
            .Select(item => new PurchaseOrderItemDto(
                item.Id,
                item.PurchaseOrderId,
                item.PurchaseOrder == null ? string.Empty : item.PurchaseOrder.OrderNumber,
                item.ItemName,
                item.Quantity,
                item.UnitCost,
                item.LineTotal))
            .ToListAsync(cancellationToken);

        var workflows = (await readDbContext.WorkflowInstances
            .Include(item => item.Definition)
            .Include(item => item.CurrentStep)
            .Include(item => item.History)
            .OrderByDescending(item => item.UpdatedAt)
            .ThenByDescending(item => item.CreatedAt)
            .Take(80)
            .ToListAsync(cancellationToken))
            .Select(MapWorkflowInstance)
            .ToList();

        var activities = await readDbContext.EducationActivities
            .OrderByDescending(item => item.CreatedAt)
            .Take(40)
            .Select(item => new EducationActivityDto(
                item.Id,
                item.Module,
                item.Action,
                item.EntityType,
                item.EntityId,
                item.Title,
                item.Details,
                item.CreatedAt))
            .ToListAsync(cancellationToken);

        return new EducationReferenceDataDto(
            academicYears,
            rooms,
            classes,
            sections,
            subjects,
            teachers,
            parents,
            feeTypes,
            exams,
            fees,
            admissionApplications,
            attendances,
            marks,
            payments,
            transportRoutes,
            transportAssignments,
            transportDrivers,
            transportVehicles,
            communicationMessages,
            libraryBooks,
            libraryLoans,
            noticeEvents,
            assignments,
            assignmentSubmissions,
            assets,
            assetCategories,
            assetLocations,
            assetAssignments,
            assetMaintenanceRecords,
            assetDocuments,
            procurementVendors,
            procurementRequests,
            purchaseOrders,
            purchaseOrderItems,
            workflows,
            activities);
    }

    public async Task<AcademicYearDto> CreateAcademicYearAsync(CreateAcademicYearRequest request, CancellationToken cancellationToken)
    {
        if (request.EndDate < request.StartDate)
        {
            throw new InvalidOperationException("Academic year end date must be after start date.");
        }

        if (request.IsCurrent)
        {
            await writeDbContext.AcademicYears
                .ExecuteUpdateAsync(setters => setters.SetProperty(item => item.IsCurrent, false), cancellationToken);
        }

        var academicYear = new AcademicYear
        {
            Name = Required(request.Name, "Academic year name"),
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            IsCurrent = request.IsCurrent
        };

        writeDbContext.AcademicYears.Add(academicYear);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Academic Management",
            "Created",
            nameof(AcademicYear),
            academicYear.Id,
            academicYear.Name,
            $"{academicYear.StartDate:yyyy-MM-dd} to {academicYear.EndDate:yyyy-MM-dd}",
            cancellationToken);
        return new AcademicYearDto(academicYear.Id, academicYear.Name, academicYear.StartDate, academicYear.EndDate, academicYear.IsCurrent);
    }

    public async Task<RoomDto> CreateRoomAsync(CreateRoomRequest request, CancellationToken cancellationToken)
    {
        var room = new Room
        {
            RoomNumber = Required(request.RoomNumber, "Room number"),
            Name = Required(request.Name, "Room name"),
            Location = TrimOrNull(request.Location),
            Capacity = Positive(request.Capacity, "Room capacity")
        };

        writeDbContext.Rooms.Add(room);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        return new RoomDto(room.Id, room.RoomNumber, room.Name, room.Location, room.Capacity);
    }

    public async Task<SchoolClassDto> CreateClassAsync(CreateClassRequest request, CancellationToken cancellationToken)
    {
        var academicYear = await RequireAcademicYearAsync(request.AcademicYearId, cancellationToken);
        var schoolClass = new SchoolClass
        {
            Name = Required(request.Name, "Class name"),
            Description = TrimOrNull(request.Description),
            AcademicYearId = academicYear.Id
        };

        writeDbContext.Classes.Add(schoolClass);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Academic Management",
            "Created",
            nameof(SchoolClass),
            schoolClass.Id,
            schoolClass.Name,
            $"Academic year: {academicYear.Name}",
            cancellationToken);
        return new SchoolClassDto(schoolClass.Id, schoolClass.Name, schoolClass.Description, academicYear.Id, academicYear.Name);
    }

    public async Task<SectionDto> CreateSectionAsync(CreateSectionRequest request, CancellationToken cancellationToken)
    {
        var schoolClass = await RequireClassAsync(request.ClassId, cancellationToken);
        var room = await RequireRoomAsync(request.RoomId, cancellationToken);
        var section = new SchoolSection
        {
            ClassId = schoolClass.Id,
            Name = Required(request.Name, "Section name"),
            Capacity = Positive(request.Capacity, "Section capacity"),
            RoomId = room.Id
        };

        writeDbContext.Sections.Add(section);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Academic Management",
            "Created",
            nameof(SchoolSection),
            section.Id,
            $"{schoolClass.Name} / Section {section.Name}",
            $"Room: {room.Name}, capacity: {section.Capacity}",
            cancellationToken);
        return new SectionDto(section.Id, schoolClass.Id, schoolClass.Name, section.Name, section.Capacity, room.Id, room.Name, 0);
    }

    public async Task<SubjectDto> CreateSubjectAsync(CreateSubjectRequest request, CancellationToken cancellationToken)
    {
        var subject = new Subject
        {
            Name = Required(request.Name, "Subject name"),
            Code = Required(request.Code, "Subject code"),
            Description = TrimOrNull(request.Description),
            IsActive = request.IsActive
        };

        writeDbContext.Subjects.Add(subject);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Academic Management",
            "Created",
            nameof(Subject),
            subject.Id,
            subject.Name,
            $"Code: {subject.Code}",
            cancellationToken);
        return new SubjectDto(subject.Id, subject.Name, subject.Code, subject.Description, subject.IsActive);
    }

    public async Task<TeacherDto> CreateTeacherAsync(CreateTeacherRequest request, CancellationToken cancellationToken)
    {
        var teacher = new Teacher
        {
            EmployeeNo = Required(request.EmployeeNo, "Employee number"),
            FirstName = Required(request.FirstName, "First name"),
            LastName = Required(request.LastName, "Last name"),
            Email = TrimOrNull(request.Email),
            Phone = TrimOrNull(request.Phone),
            Qualification = TrimOrNull(request.Qualification)
        };

        writeDbContext.Teachers.Add(teacher);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Staff Management",
            "Created",
            nameof(Teacher),
            teacher.Id,
            $"{teacher.FirstName} {teacher.LastName}",
            $"Employee no: {teacher.EmployeeNo}",
            cancellationToken);
        return MapTeacher(teacher);
    }

    public async Task<ClassSubjectDto> AssignSubjectToClassAsync(AssignClassSubjectRequest request, CancellationToken cancellationToken)
    {
        var schoolClass = await RequireClassAsync(request.ClassId, cancellationToken);
        var subject = await RequireSubjectAsync(request.SubjectId, cancellationToken);
        var academicYear = await RequireAcademicYearAsync(request.AcademicYearId, cancellationToken);

        var existing = await writeDbContext.ClassSubjects.FindAsync([request.ClassId, request.SubjectId, request.AcademicYearId], cancellationToken);
        if (existing is null)
        {
            writeDbContext.ClassSubjects.Add(new ClassSubject
            {
                ClassId = request.ClassId,
                SubjectId = request.SubjectId,
                AcademicYearId = request.AcademicYearId
            });
            await writeDbContext.SaveChangesAsync(cancellationToken);
            await RecordActivityAsync(
                "Academic Management",
                "Assigned",
                nameof(ClassSubject),
                null,
                $"{subject.Name} assigned to {schoolClass.Name}",
                $"Academic year: {academicYear.Name}",
                cancellationToken);
        }

        return new ClassSubjectDto(schoolClass.Id, schoolClass.Name, subject.Id, subject.Name, academicYear.Id, academicYear.Name);
    }

    public async Task<TeacherSubjectDto> AssignSubjectToTeacherAsync(AssignTeacherSubjectRequest request, CancellationToken cancellationToken)
    {
        var teacher = await RequireTeacherAsync(request.TeacherId, cancellationToken);
        var subject = await RequireSubjectAsync(request.SubjectId, cancellationToken);
        var academicYear = await RequireAcademicYearAsync(request.AcademicYearId, cancellationToken);

        var existing = await writeDbContext.TeacherSubjects.FindAsync([request.TeacherId, request.SubjectId, request.AcademicYearId], cancellationToken);
        if (existing is null)
        {
            writeDbContext.TeacherSubjects.Add(new TeacherSubject
            {
                TeacherId = request.TeacherId,
                SubjectId = request.SubjectId,
                AcademicYearId = request.AcademicYearId
            });
            await writeDbContext.SaveChangesAsync(cancellationToken);
            await RecordActivityAsync(
                "Staff Management",
                "Assigned",
                nameof(TeacherSubject),
                null,
                $"{subject.Name} assigned to {teacher.FirstName} {teacher.LastName}",
                $"Academic year: {academicYear.Name}",
                cancellationToken);
        }

        return new TeacherSubjectDto(teacher.Id, $"{teacher.FirstName} {teacher.LastName}", subject.Id, subject.Name, academicYear.Id, academicYear.Name);
    }

    public async Task<ParentDto> CreateParentAsync(CreateParentRequest request, CancellationToken cancellationToken)
    {
        var parent = new Parent
        {
            FirstName = Required(request.FirstName, "Parent first name"),
            LastName = Required(request.LastName, "Parent last name"),
            Email = TrimOrNull(request.Email),
            Phone = TrimOrNull(request.Phone),
            Address = TrimOrNull(request.Address)
        };

        writeDbContext.Parents.Add(parent);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Student Management",
            "Created",
            nameof(Parent),
            parent.Id,
            ParentName(parent),
            parent.Email,
            cancellationToken);
        return MapParent(parent);
    }

    public async Task<StudentParentDto> LinkStudentParentAsync(LinkStudentParentRequest request, CancellationToken cancellationToken)
    {
        var student = await RequireStudentAsync(request.StudentId, cancellationToken);
        var parent = await RequireParentAsync(request.ParentId, cancellationToken);
        var relationship = Required(request.Relationship, "Relationship");

        var existing = await writeDbContext.StudentParents.FindAsync([student.Id, parent.Id], cancellationToken);
        if (existing is null)
        {
            writeDbContext.StudentParents.Add(new StudentParent
            {
                StudentId = student.Id,
                ParentId = parent.Id,
                Relationship = relationship
            });
        }
        else
        {
            existing.Relationship = relationship;
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Student Management",
            "Linked",
            nameof(StudentParent),
            null,
            $"{ParentName(parent)} linked to {StudentName(student)}",
            $"Relationship: {relationship}",
            cancellationToken);
        return new StudentParentDto(student.Id, StudentName(student), parent.Id, ParentName(parent), relationship);
    }

    public async Task<AttendanceDto> RecordAttendanceAsync(RecordAttendanceRequest request, CancellationToken cancellationToken)
    {
        var student = await RequireStudentAsync(request.StudentId, cancellationToken);
        var status = Required(request.Status, "Attendance status");

        var attendance = await writeDbContext.Attendances
            .FirstOrDefaultAsync(item => item.StudentId == request.StudentId && item.Date == request.Date, cancellationToken);

        if (attendance is null)
        {
            attendance = new Attendance
            {
                StudentId = request.StudentId,
                Date = request.Date,
                Status = status,
                Remarks = TrimOrNull(request.Remarks)
            };
            writeDbContext.Attendances.Add(attendance);
        }
        else
        {
            attendance.Status = status;
            attendance.Remarks = TrimOrNull(request.Remarks);
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Attendance Management",
            "Recorded",
            nameof(Attendance),
            attendance.Id,
            $"{StudentName(student)} - {attendance.Status}",
            $"{attendance.Date:yyyy-MM-dd}{(string.IsNullOrWhiteSpace(attendance.Remarks) ? string.Empty : $" - {attendance.Remarks}")}",
            cancellationToken);
        return new AttendanceDto(attendance.Id, student.Id, StudentName(student), attendance.Date, attendance.Status, attendance.Remarks);
    }

    public async Task<ExamDto> CreateExamAsync(CreateExamRequest request, CancellationToken cancellationToken)
    {
        var schoolClass = await RequireClassAsync(request.ClassId, cancellationToken);
        var exam = new Exam
        {
            Name = Required(request.Name, "Exam name"),
            ClassId = request.ClassId,
            ExamDate = request.ExamDate,
            TotalMarks = PositiveDecimal(request.TotalMarks, "Total marks")
        };

        writeDbContext.Exams.Add(exam);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Examination Management",
            "Created",
            nameof(Exam),
            exam.Id,
            exam.Name,
            $"{schoolClass.Name}, {exam.ExamDate:yyyy-MM-dd}, {exam.TotalMarks:N0} marks",
            cancellationToken);
        return new ExamDto(exam.Id, exam.Name, schoolClass.Id, schoolClass.Name, exam.ExamDate, exam.TotalMarks);
    }

    public async Task<MarksDto> RecordMarksAsync(RecordMarksRequest request, CancellationToken cancellationToken)
    {
        var student = await RequireStudentAsync(request.StudentId, cancellationToken);
        var exam = await RequireExamAsync(request.ExamId, cancellationToken);
        if (request.ObtainedMarks > exam.TotalMarks)
        {
            throw new InvalidOperationException("Obtained marks cannot exceed total exam marks.");
        }

        var marks = await writeDbContext.Marks
            .FirstOrDefaultAsync(item => item.StudentId == request.StudentId && item.ExamId == request.ExamId, cancellationToken);

        if (marks is null)
        {
            marks = new Marks
            {
                StudentId = request.StudentId,
                ExamId = request.ExamId,
                ObtainedMarks = request.ObtainedMarks,
                Grade = TrimOrNull(request.Grade)
            };
            writeDbContext.Marks.Add(marks);
        }
        else
        {
            marks.ObtainedMarks = request.ObtainedMarks;
            marks.Grade = TrimOrNull(request.Grade);
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Examination Management",
            "Recorded",
            nameof(Marks),
            marks.Id,
            $"{StudentName(student)} - {exam.Name}",
            $"{marks.ObtainedMarks:N2}/{exam.TotalMarks:N2}{(string.IsNullOrWhiteSpace(marks.Grade) ? string.Empty : $" ({marks.Grade})")}",
            cancellationToken);
        return new MarksDto(marks.Id, student.Id, StudentName(student), exam.Id, exam.Name, marks.ObtainedMarks, marks.Grade);
    }

    public async Task<FeeTypeDto> CreateFeeTypeAsync(CreateFeeTypeRequest request, CancellationToken cancellationToken)
    {
        var feeType = new FeeType
        {
            Name = Required(request.Name, "Fee type name"),
            Description = TrimOrNull(request.Description)
        };

        writeDbContext.FeeTypes.Add(feeType);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Fee Management",
            "Created",
            nameof(FeeType),
            feeType.Id,
            feeType.Name,
            feeType.Description,
            cancellationToken);
        return new FeeTypeDto(feeType.Id, feeType.Name, feeType.Description);
    }

    public async Task<FeeDto> CreateFeeAsync(CreateFeeRequest request, CancellationToken cancellationToken)
    {
        var student = await RequireStudentAsync(request.StudentId, cancellationToken);
        var feeType = await RequireFeeTypeAsync(request.FeeTypeId, cancellationToken);
        var fee = new Fee
        {
            StudentId = student.Id,
            FeeTypeId = feeType.Id,
            Amount = PositiveDecimal(request.Amount, "Fee amount"),
            DueDate = request.DueDate,
            Status = Required(request.Status, "Fee status")
        };

        writeDbContext.Fees.Add(fee);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Fee Management",
            "Created",
            nameof(Fee),
            fee.Id,
            $"{feeType.Name} for {StudentName(student)}",
            $"{fee.Amount:N2}, due {fee.DueDate:yyyy-MM-dd}, status {fee.Status}",
            cancellationToken);
        return new FeeDto(fee.Id, student.Id, StudentName(student), feeType.Id, feeType.Name, fee.Amount, fee.DueDate, fee.Status);
    }

    public async Task<PaymentDto> RecordPaymentAsync(RecordPaymentRequest request, CancellationToken cancellationToken)
    {
        var fee = await writeDbContext.Fees
            .Include(item => item.Payments)
            .FirstOrDefaultAsync(item => item.Id == request.FeeId, cancellationToken)
            ?? throw new InvalidOperationException($"Fee '{request.FeeId}' was not found.");

        var payment = new Payment
        {
            FeeId = fee.Id,
            Amount = PositiveDecimal(request.Amount, "Payment amount"),
            PaymentDate = request.PaymentDate,
            Mode = Required(request.Mode, "Payment mode"),
            TransactionId = TrimOrNull(request.TransactionId),
            ReceiptNo = TrimOrNull(request.ReceiptNo)
        };

        writeDbContext.Payments.Add(payment);

        var paidAmount = fee.Payments.Sum(item => item.Amount) + payment.Amount;
        fee.Status = paidAmount >= fee.Amount ? "Paid" : "Partially Paid";

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Fee Management",
            "Payment Recorded",
            nameof(Payment),
            payment.Id,
            $"Payment for fee #{fee.Id}",
            $"{payment.Amount:N2} by {payment.Mode}",
            cancellationToken);
        return new PaymentDto(payment.Id, payment.FeeId, payment.Amount, payment.PaymentDate, payment.Mode, payment.TransactionId, payment.ReceiptNo);
    }

    public async Task<PaymentDto> SettleFeeAsync(int id, SettleFeeRequest request, CancellationToken cancellationToken)
    {
        var fee = await writeDbContext.Fees
            .Include(item => item.Payments)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Fee '{id}' was not found.");

        var outstandingAmount = fee.Amount - fee.Payments.Sum(item => item.Amount);
        if (outstandingAmount <= 0)
        {
            fee.Status = "Paid";
            await writeDbContext.SaveChangesAsync(cancellationToken);
            throw new InvalidOperationException($"Fee '{id}' is already paid.");
        }

        var payment = new Payment
        {
            FeeId = fee.Id,
            Amount = outstandingAmount,
            PaymentDate = request.PaymentDate == default ? DateOnly.FromDateTime(DateTime.UtcNow) : request.PaymentDate,
            Mode = Required(request.Mode, "Payment mode"),
            TransactionId = TrimOrNull(request.TransactionId),
            ReceiptNo = TrimOrNull(request.ReceiptNo)
        };

        writeDbContext.Payments.Add(payment);
        fee.Status = "Paid";

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Fee Management",
            "Settled",
            nameof(Fee),
            fee.Id,
            $"Fee #{fee.Id} settled",
            $"{payment.Amount:N2} by {payment.Mode}",
            cancellationToken);
        return new PaymentDto(payment.Id, payment.FeeId, payment.Amount, payment.PaymentDate, payment.Mode, payment.TransactionId, payment.ReceiptNo);
    }

    public async Task<AdmissionApplicationDto> CreateAdmissionApplicationAsync(CreateAdmissionApplicationRequest request, CancellationToken cancellationToken)
    {
        var schoolClass = await RequireClassAsync(request.AppliedClassId, cancellationToken);
        var application = new AdmissionApplication
        {
            ApplicationNo = Required(request.ApplicationNo, "Application number"),
            ApplicantName = Required(request.ApplicantName, "Applicant name"),
            GuardianName = TrimOrNull(request.GuardianName),
            Email = TrimOrNull(request.Email),
            Phone = TrimOrNull(request.Phone),
            AppliedClassId = schoolClass.Id,
            ApplicationDate = request.ApplicationDate,
            Status = Required(request.Status, "Application status"),
            Notes = TrimOrNull(request.Notes)
        };

        writeDbContext.AdmissionApplications.Add(application);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Admission Management",
            "Created",
            nameof(AdmissionApplication),
            application.Id,
            application.ApplicantName,
            $"Applied class: {schoolClass.Name}, status: {application.Status}",
            cancellationToken);
        return MapAdmissionApplication(application, schoolClass);
    }

    public async Task<AdmissionApplicationDto> UpdateAdmissionStatusAsync(int id, UpdateAdmissionStatusRequest request, CancellationToken cancellationToken)
    {
        var application = await writeDbContext.AdmissionApplications
            .Include(item => item.AppliedClass)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Admission application '{id}' was not found.");

        application.Status = Required(request.Status, "Application status");
        if (request.Notes is not null)
        {
            application.Notes = TrimOrNull(request.Notes);
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Admission Management",
            "Status Updated",
            nameof(AdmissionApplication),
            application.Id,
            application.ApplicantName,
            $"Status: {application.Status}",
            cancellationToken);
        return MapAdmissionApplication(
            application,
            application.AppliedClass ?? await RequireClassAsync(application.AppliedClassId, cancellationToken));
    }

    public async Task<TransportRouteDto> CreateTransportRouteAsync(CreateTransportRouteRequest request, CancellationToken cancellationToken)
    {
        TransportVehicle? vehicle = null;
        if (request.VehicleId.HasValue)
        {
            vehicle = await writeDbContext.TransportVehicles
                .FirstOrDefaultAsync(item => item.Id == request.VehicleId.Value, cancellationToken)
                ?? throw new InvalidOperationException($"Transport vehicle '{request.VehicleId}' was not found.");
        }

        TransportDriver? driver = null;
        if (request.DriverId.HasValue)
        {
            driver = await writeDbContext.TransportDrivers
                .FirstOrDefaultAsync(item => item.Id == request.DriverId.Value, cancellationToken)
                ?? throw new InvalidOperationException($"Transport driver '{request.DriverId}' was not found.");
        }

        var capacity = request.Capacity > 0 ? request.Capacity : vehicle?.Capacity ?? 0;
        var route = new TransportRoute
        {
            RouteCode = Required(request.RouteCode, "Route code"),
            Name = Required(request.Name, "Route name"),
            VehicleId = vehicle?.Id,
            Vehicle = vehicle,
            VehicleNo = vehicle?.VehicleNo ?? TrimOrNull(request.VehicleNo),
            DriverId = driver?.Id,
            Driver = driver,
            DriverName = driver?.FullName ?? TrimOrNull(request.DriverName),
            DriverPhone = driver?.Phone ?? TrimOrNull(request.DriverPhone),
            Capacity = Positive(capacity, "Route capacity"),
            Status = Required(request.Status, "Route status")
        };

        writeDbContext.TransportRoutes.Add(route);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Transport Management",
            "Created",
            nameof(TransportRoute),
            route.Id,
            route.Name,
            $"Route code: {route.RouteCode}, capacity: {route.Capacity}",
            cancellationToken);
        return MapTransportRoute(route, 0);
    }

    public async Task<TransportDriverDto> CreateTransportDriverAsync(CreateTransportDriverRequest request, CancellationToken cancellationToken)
    {
        var fullName = Required(request.FullName, "Driver name");
        var licenseNo = TrimOrNull(request.LicenseNo);
        if (licenseNo is not null
            && await writeDbContext.TransportDrivers.AnyAsync(item => item.LicenseNo == licenseNo, cancellationToken))
        {
            throw new InvalidOperationException($"Driver license '{licenseNo}' already exists.");
        }

        var driver = new TransportDriver
        {
            FullName = fullName,
            Phone = TrimOrNull(request.Phone),
            LicenseNo = licenseNo,
            LicenseExpiry = request.LicenseExpiry,
            Status = Required(request.Status, "Driver status")
        };

        writeDbContext.TransportDrivers.Add(driver);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Transport Management",
            "Created",
            nameof(TransportDriver),
            driver.Id,
            driver.FullName,
            $"Phone: {driver.Phone ?? "not assigned"}",
            cancellationToken);
        return MapTransportDriver(driver);
    }

    public async Task<TransportVehicleDto> CreateTransportVehicleAsync(CreateTransportVehicleRequest request, CancellationToken cancellationToken)
    {
        var vehicleNo = Required(request.VehicleNo, "Vehicle number");
        if (await writeDbContext.TransportVehicles.AnyAsync(item => item.VehicleNo == vehicleNo, cancellationToken))
        {
            throw new InvalidOperationException($"Transport vehicle '{vehicleNo}' already exists.");
        }

        var vehicle = new TransportVehicle
        {
            VehicleNo = vehicleNo,
            PlateNo = TrimOrNull(request.PlateNo),
            Model = TrimOrNull(request.Model),
            Capacity = Positive(request.Capacity, "Vehicle capacity"),
            Status = Required(request.Status, "Vehicle status")
        };

        writeDbContext.TransportVehicles.Add(vehicle);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Transport Management",
            "Created",
            nameof(TransportVehicle),
            vehicle.Id,
            vehicle.VehicleNo,
            $"Capacity: {vehicle.Capacity}",
            cancellationToken);
        return MapTransportVehicle(vehicle);
    }

    public async Task<StudentTransportAssignmentDto> AssignStudentTransportAsync(AssignStudentTransportRequest request, CancellationToken cancellationToken)
    {
        var student = await RequireStudentAsync(request.StudentId, cancellationToken);
        var route = await RequireTransportRouteAsync(request.TransportRouteId, cancellationToken);
        var assignment = await writeDbContext.StudentTransportAssignments
            .FirstOrDefaultAsync(
                item => item.StudentId == request.StudentId && item.TransportRouteId == request.TransportRouteId,
                cancellationToken);

        if (assignment is null)
        {
            assignment = new StudentTransportAssignment
            {
                StudentId = student.Id,
                TransportRouteId = route.Id,
                PickupPoint = Required(request.PickupPoint, "Pickup point"),
                DropoffPoint = TrimOrNull(request.DropoffPoint),
                FeeAmount = PositiveDecimal(request.FeeAmount, "Transport fee"),
                StartDate = request.StartDate,
                Status = Required(request.Status, "Transport assignment status")
            };
            writeDbContext.StudentTransportAssignments.Add(assignment);
        }
        else
        {
            assignment.PickupPoint = Required(request.PickupPoint, "Pickup point");
            assignment.DropoffPoint = TrimOrNull(request.DropoffPoint);
            assignment.FeeAmount = PositiveDecimal(request.FeeAmount, "Transport fee");
            assignment.StartDate = request.StartDate;
            assignment.Status = Required(request.Status, "Transport assignment status");
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Transport Management",
            "Assigned",
            nameof(StudentTransportAssignment),
            assignment.Id,
            $"{StudentName(student)} assigned to {route.Name}",
            $"{assignment.PickupPoint} to {assignment.DropoffPoint ?? "not assigned"}",
            cancellationToken);
        return MapTransportAssignment(assignment, student, route);
    }

    public async Task<CommunicationMessageDto> CreateCommunicationMessageAsync(CreateCommunicationMessageRequest request, CancellationToken cancellationToken)
    {
        var status = Required(request.Status, "Message status");
        var audience = Required(request.Audience, "Message audience");
        await EnsureCommunicationTargetsAsync(request, cancellationToken);

        var message = new CommunicationMessage
        {
            CreatedByUserId = request.CreatedByUserId,
            ClassId = request.ClassId,
            SectionId = request.SectionId,
            TransportRouteId = request.TransportRouteId,
            Channel = Required(request.Channel, "Message channel"),
            Audience = audience,
            Subject = Required(request.Subject, "Message subject"),
            Body = Required(request.Body, "Message body"),
            Status = status,
            ScheduledAt = request.ScheduledAt,
            SentAt = status.Equals("Sent", StringComparison.OrdinalIgnoreCase) ? DateTimeOffset.UtcNow : null
        };

        var recipients = await BuildCommunicationRecipientsAsync(message, audience, status, cancellationToken);
        message.RecipientCount = recipients.Count > 0 ? recipients.Count : Positive(request.RecipientCount, "Recipient count");
        foreach (var recipient in recipients)
        {
            message.Recipients.Add(recipient);
        }

        writeDbContext.CommunicationMessages.Add(message);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Communication",
            "Created",
            nameof(CommunicationMessage),
            message.Id,
            message.Subject,
            $"{message.Channel} to {message.Audience}, recipients: {message.RecipientCount}",
            cancellationToken);
        return MapCommunicationMessage(
            await writeDbContext.CommunicationMessages
                .Include(item => item.CreatedByUser)
                .Include(item => item.Class)
                .Include(item => item.Section)
                .Include(item => item.TransportRoute)
                .Include(item => item.Recipients)
                    .ThenInclude(item => item.Student)
                .Include(item => item.Recipients)
                    .ThenInclude(item => item.Parent)
                .Include(item => item.Recipients)
                    .ThenInclude(item => item.Teacher)
                .Include(item => item.Recipients)
                    .ThenInclude(item => item.User)
                .SingleAsync(item => item.Id == message.Id, cancellationToken));
    }

    public async Task<CommunicationMessageDto> SendCommunicationMessageAsync(int id, CancellationToken cancellationToken)
    {
        var message = await writeDbContext.CommunicationMessages
            .Include(item => item.CreatedByUser)
            .Include(item => item.Class)
            .Include(item => item.Section)
            .Include(item => item.TransportRoute)
            .Include(item => item.Recipients)
                .ThenInclude(item => item.Student)
            .Include(item => item.Recipients)
                .ThenInclude(item => item.Parent)
            .Include(item => item.Recipients)
                .ThenInclude(item => item.Teacher)
            .Include(item => item.Recipients)
                .ThenInclude(item => item.User)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Communication message '{id}' was not found.");

        if (!message.Recipients.Any())
        {
            var recipients = await BuildCommunicationRecipientsAsync(message, message.Audience, "Sent", cancellationToken);
            foreach (var recipient in recipients)
            {
                message.Recipients.Add(recipient);
            }

            message.RecipientCount = recipients.Count > 0 ? recipients.Count : message.RecipientCount;
        }

        var sentAt = DateTimeOffset.UtcNow;
        message.Status = "Sent";
        message.SentAt = sentAt;
        foreach (var recipient in message.Recipients)
        {
            recipient.DeliveryStatus = "Sent";
            recipient.DeliveredAt ??= sentAt;
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Communication",
            "Sent",
            nameof(CommunicationMessage),
            message.Id,
            message.Subject,
            $"Recipients: {message.RecipientCount}",
            cancellationToken);
        return MapCommunicationMessage(message);
    }

    public async Task<LibraryBookDto> CreateLibraryBookAsync(CreateLibraryBookRequest request, CancellationToken cancellationToken)
    {
        var totalCopies = Positive(request.CopiesTotal, "Total copies");
        if (request.CopiesAvailable < 0 || request.CopiesAvailable > totalCopies)
        {
            throw new InvalidOperationException("Available copies must be between zero and total copies.");
        }

        var book = new LibraryBook
        {
            Isbn = Required(request.Isbn, "ISBN"),
            Title = Required(request.Title, "Book title"),
            Author = TrimOrNull(request.Author),
            Category = TrimOrNull(request.Category),
            CopiesTotal = totalCopies,
            CopiesAvailable = request.CopiesAvailable,
            Status = Required(request.Status, "Book status")
        };

        writeDbContext.LibraryBooks.Add(book);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Library Management",
            "Created",
            nameof(LibraryBook),
            book.Id,
            book.Title,
            $"ISBN: {book.Isbn}, copies: {book.CopiesAvailable}/{book.CopiesTotal}",
            cancellationToken);
        return MapLibraryBook(book);
    }

    public async Task<LibraryLoanDto> RecordLibraryLoanAsync(RecordLibraryLoanRequest request, CancellationToken cancellationToken)
    {
        if (request.DueDate < request.IssueDate)
        {
            throw new InvalidOperationException("Due date must be after issue date.");
        }

        var book = await RequireLibraryBookAsync(request.BookId, cancellationToken);
        var student = await RequireStudentAsync(request.StudentId, cancellationToken);

        if (request.ReturnDate is null && book.CopiesAvailable <= 0)
        {
            throw new InvalidOperationException("No available copies remain for this book.");
        }

        var loan = new LibraryLoan
        {
            BookId = book.Id,
            StudentId = student.Id,
            IssueDate = request.IssueDate,
            DueDate = request.DueDate,
            ReturnDate = request.ReturnDate,
            Status = Required(request.Status, "Loan status")
        };

        writeDbContext.LibraryLoans.Add(loan);
        if (loan.ReturnDate is null)
        {
            book.CopiesAvailable -= 1;
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Library Management",
            "Loaned",
            nameof(LibraryLoan),
            loan.Id,
            $"{book.Title} loaned to {StudentName(student)}",
            $"Due {loan.DueDate:yyyy-MM-dd}",
            cancellationToken);
        return MapLibraryLoan(loan, book, student);
    }

    public async Task<LibraryLoanDto> ReturnLibraryLoanAsync(int id, ReturnLibraryLoanRequest request, CancellationToken cancellationToken)
    {
        var loan = await writeDbContext.LibraryLoans
            .Include(item => item.Book)
            .Include(item => item.Student)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Library loan '{id}' was not found.");

        if (loan.ReturnDate is null)
        {
            var returnDate = request.ReturnDate == default ? DateOnly.FromDateTime(DateTime.UtcNow) : request.ReturnDate;
            if (returnDate < loan.IssueDate)
            {
                throw new InvalidOperationException("Return date must be after issue date.");
            }

            loan.ReturnDate = returnDate;
            loan.Status = "Returned";
            if (loan.Book is not null)
            {
                loan.Book.CopiesAvailable = Math.Min(loan.Book.CopiesTotal, loan.Book.CopiesAvailable + 1);
            }
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Library Management",
            "Returned",
            nameof(LibraryLoan),
            loan.Id,
            $"{loan.Book?.Title ?? $"Book #{loan.BookId}"} returned",
            $"Student: {loan.Student?.FirstName} {loan.Student?.LastName}",
            cancellationToken);
        return MapLibraryLoan(
            loan,
            loan.Book ?? await RequireLibraryBookAsync(loan.BookId, cancellationToken),
            loan.Student ?? await RequireStudentAsync(loan.StudentId, cancellationToken));
    }

    public async Task<NoticeEventDto> CreateNoticeEventAsync(CreateNoticeEventRequest request, CancellationToken cancellationToken)
    {
        if (request.EndDate < request.StartDate)
        {
            throw new InvalidOperationException("End date must be after start date.");
        }

        await EnsureNoticeTargetsAsync(request, cancellationToken);

        var noticeEvent = new NoticeEvent
        {
            CreatedByUserId = request.CreatedByUserId,
            ClassId = request.ClassId,
            SectionId = request.SectionId,
            Title = Required(request.Title, "Title"),
            Category = Required(request.Category, "Category"),
            Audience = Required(request.Audience, "Audience"),
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            Status = Required(request.Status, "Status"),
            Description = TrimOrNull(request.Description)
        };

        writeDbContext.NoticeEvents.Add(noticeEvent);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Notice & Event Management",
            "Created",
            nameof(NoticeEvent),
            noticeEvent.Id,
            noticeEvent.Title,
            $"{noticeEvent.Category}, {noticeEvent.Status}",
            cancellationToken);
        return MapNoticeEvent(
            await writeDbContext.NoticeEvents
                .Include(item => item.CreatedByUser)
                .Include(item => item.Class)
                .Include(item => item.Section)
                .SingleAsync(item => item.Id == noticeEvent.Id, cancellationToken));
    }

    public async Task<NoticeEventDto> UpdateNoticeStatusAsync(int id, UpdateNoticeStatusRequest request, CancellationToken cancellationToken)
    {
        var noticeEvent = await writeDbContext.NoticeEvents
            .Include(item => item.CreatedByUser)
            .Include(item => item.Class)
            .Include(item => item.Section)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Notice/event '{id}' was not found.");

        noticeEvent.Status = Required(request.Status, "Notice status");

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Notice & Event Management",
            "Status Updated",
            nameof(NoticeEvent),
            noticeEvent.Id,
            noticeEvent.Title,
            $"Status: {noticeEvent.Status}",
            cancellationToken);
        return MapNoticeEvent(noticeEvent);
    }

    public async Task<AssignmentDto> CreateAssignmentAsync(CreateAssignmentRequest request, CancellationToken cancellationToken)
    {
        var assignmentNo = Required(request.AssignmentNo, "Assignment number");
        if (await writeDbContext.Assignments.AnyAsync(item => item.AssignmentNo == assignmentNo, cancellationToken))
        {
            throw new InvalidOperationException($"Assignment number '{assignmentNo}' is already used.");
        }

        var assignedDate = request.AssignedDate == default
            ? DateOnly.FromDateTime(DateTime.UtcNow)
            : request.AssignedDate;
        var dueDate = request.DueDate == default
            ? assignedDate.AddDays(7)
            : request.DueDate;
        if (dueDate < assignedDate)
        {
            throw new InvalidOperationException("Assignment due date must be after assigned date.");
        }

        var schoolClass = await RequireClassAsync(request.ClassId, cancellationToken);
        var subject = await RequireSubjectAsync(request.SubjectId, cancellationToken);
        SchoolSection? section = null;
        if (request.SectionId.HasValue)
        {
            section = await writeDbContext.Sections.FirstOrDefaultAsync(item => item.Id == request.SectionId.Value, cancellationToken)
                ?? throw new InvalidOperationException($"Section '{request.SectionId}' was not found.");

            if (section.ClassId != schoolClass.Id)
            {
                throw new InvalidOperationException("Selected section does not belong to the selected class.");
            }
        }

        Teacher? teacher = null;
        if (request.TeacherId.HasValue)
        {
            teacher = await RequireTeacherAsync(request.TeacherId.Value, cancellationToken);
        }

        var totalMarks = PositiveDecimal(request.TotalMarks, "Total marks");
        var assignment = new Assignment
        {
            AssignmentNo = assignmentNo,
            Title = Required(request.Title, "Assignment title"),
            Description = TrimOrNull(request.Description),
            ClassId = schoolClass.Id,
            Class = schoolClass,
            SectionId = section?.Id,
            Section = section,
            SubjectId = subject.Id,
            Subject = subject,
            TeacherId = teacher?.Id,
            Teacher = teacher,
            AssignedDate = assignedDate,
            DueDate = dueDate,
            TotalMarks = totalMarks,
            Status = Required(request.Status, "Assignment status")
        };

        writeDbContext.Assignments.Add(assignment);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Assignment Management",
            "Created",
            nameof(Assignment),
            assignment.Id,
            assignment.Title,
            $"{schoolClass.Name}, {subject.Name}, due {assignment.DueDate:yyyy-MM-dd}",
            cancellationToken);

        return MapAssignment(
            await writeDbContext.Assignments
                .Include(item => item.Class)
                .Include(item => item.Section)
                .Include(item => item.Subject)
                .Include(item => item.Teacher)
                .Include(item => item.Submissions)
                .SingleAsync(item => item.Id == assignment.Id, cancellationToken));
    }

    public async Task<AssignmentSubmissionDto> CreateAssignmentSubmissionAsync(CreateAssignmentSubmissionRequest request, CancellationToken cancellationToken)
    {
        var assignment = await RequireAssignmentAsync(request.AssignmentId, cancellationToken);
        var student = await RequireStudentAsync(request.StudentId, cancellationToken);

        var existingSubmission = await writeDbContext.AssignmentSubmissions
            .FirstOrDefaultAsync(item => item.AssignmentId == assignment.Id && item.StudentId == student.Id, cancellationToken);

        var submittedAt = request.SubmittedAt;
        var status = Required(request.Status, "Submission status");
        var obtainedMarks = request.ObtainedMarks;
        if (obtainedMarks.HasValue && (obtainedMarks.Value < 0 || obtainedMarks.Value > assignment.TotalMarks))
        {
            throw new InvalidOperationException("Obtained marks must be between zero and assignment total marks.");
        }

        AssignmentSubmission submission;
        if (existingSubmission is null)
        {
            submission = new AssignmentSubmission
            {
                AssignmentId = assignment.Id,
                Assignment = assignment,
                StudentId = student.Id,
                Student = student,
                SubmittedAt = submittedAt,
                Status = status,
                ObtainedMarks = obtainedMarks,
                Feedback = TrimOrNull(request.Feedback)
            };

            writeDbContext.AssignmentSubmissions.Add(submission);
        }
        else
        {
            submission = existingSubmission;
            submission.SubmittedAt = submittedAt;
            submission.Status = status;
            submission.ObtainedMarks = obtainedMarks;
            submission.Feedback = TrimOrNull(request.Feedback);
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Assignment Management",
            existingSubmission is null ? "Submitted" : "Submission Updated",
            nameof(AssignmentSubmission),
            submission.Id,
            assignment.Title,
            $"{StudentName(student)} - {submission.Status}",
            cancellationToken);
        await UpsertWorkflowFromActivityAsync(
            "Assignment Management",
            existingSubmission is null ? "Submitted" : "Submission Updated",
            nameof(Assignment),
            assignment.Id,
            assignment.Title,
            $"status: {submission.Status}; student: {StudentName(student)}",
            DateTimeOffset.UtcNow,
            cancellationToken);
        await writeDbContext.SaveChangesAsync(cancellationToken);

        return MapAssignmentSubmission(
            await writeDbContext.AssignmentSubmissions
                .Include(item => item.Assignment)
                .Include(item => item.Student)
                .SingleAsync(item => item.Id == submission.Id, cancellationToken));
    }

    public async Task<IReadOnlyCollection<int>> GetAssignmentRecipientStudentIdsAsync(int assignmentId, CancellationToken cancellationToken)
    {
        var assignment = await readDbContext.Assignments
            .AsNoTracking()
            .Where(item => item.Id == assignmentId)
            .Select(item => new
            {
                item.ClassId,
                item.SectionId
            })
            .SingleOrDefaultAsync(cancellationToken);

        if (assignment is null)
        {
            return [];
        }

        var students = readDbContext.Students
            .AsNoTracking()
            .Where(item => item.Section != null && item.Section.ClassId == assignment.ClassId);

        if (assignment.SectionId.HasValue)
        {
            students = students.Where(item => item.SectionId == assignment.SectionId.Value);
        }

        return await students
            .Select(item => item.Id)
            .ToArrayAsync(cancellationToken);
    }

    public async Task<AssetDto> CreateAssetAsync(CreateAssetRequest request, CancellationToken cancellationToken)
    {
        var assetCode = Required(request.AssetCode, "Asset code");
        if (await writeDbContext.Assets.AnyAsync(item => item.AssetCode == assetCode, cancellationToken))
        {
            throw new InvalidOperationException($"Asset code '{assetCode}' is already used.");
        }

        var category = await EnsureAssetCategoryAsync(Required(request.Category, "Asset category"), cancellationToken);
        var location = await EnsureAssetLocationAsync(Required(request.Location, "Asset location"), cancellationToken);
        var purchaseDate = request.PurchaseDate == default
            ? DateOnly.FromDateTime(DateTime.UtcNow)
            : request.PurchaseDate;
        var purchaseCost = PositiveDecimal(request.PurchaseCost, "Purchase cost");
        var currentValue = request.CurrentValue > 0 ? request.CurrentValue : purchaseCost;

        var asset = new Asset
        {
            AssetCode = assetCode,
            Name = Required(request.Name, "Asset name"),
            CategoryId = category.Id,
            Category = category.Name,
            Brand = TrimOrNull(request.Brand),
            Model = TrimOrNull(request.Model),
            SerialNumber = TrimOrNull(request.SerialNumber),
            LocationId = location.Id,
            Location = location.Name,
            AssignedTo = TrimOrNull(request.AssignedTo),
            Status = Required(request.Status, "Asset status"),
            Condition = Required(request.Condition, "Asset condition"),
            PurchaseDate = purchaseDate,
            PurchaseCost = purchaseCost,
            CurrentValue = currentValue,
            WarrantyExpiry = request.WarrantyExpiry,
            NextMaintenanceDate = request.NextMaintenanceDate,
            Supplier = TrimOrNull(request.Supplier),
            Notes = TrimOrNull(request.Notes)
        };

        writeDbContext.Assets.Add(asset);
        if (!string.IsNullOrWhiteSpace(asset.AssignedTo))
        {
            asset.Assignments.Add(new AssetAssignment
            {
                AssigneeType = "Person",
                AssignedTo = asset.AssignedTo,
                LocationId = location.Id,
                AssignedBy = "System",
                AssignedAt = DateTimeOffset.UtcNow
            });
        }

        if (asset.Status.Contains("Maintenance", StringComparison.OrdinalIgnoreCase)
            || asset.Condition.Contains("Repair", StringComparison.OrdinalIgnoreCase)
            || asset.NextMaintenanceDate.HasValue)
        {
            asset.MaintenanceRecords.Add(new AssetMaintenance
            {
                IssueTitle = asset.Status.Contains("Maintenance", StringComparison.OrdinalIgnoreCase)
                    ? "Maintenance required"
                    : "Scheduled maintenance",
                IssueDescription = asset.Notes,
                Priority = asset.Condition.Contains("Repair", StringComparison.OrdinalIgnoreCase) ? "High" : "Normal",
                Status = asset.Status.Contains("Maintenance", StringComparison.OrdinalIgnoreCase) ? "In Progress" : "Scheduled",
                ReportedAt = DateTimeOffset.UtcNow
            });
        }

        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Asset Management",
            "Created",
            nameof(Asset),
            asset.Id,
            asset.Name,
            $"{asset.AssetCode}, {asset.Status}, {asset.Location}",
            cancellationToken);

        return MapAsset(
            await writeDbContext.Assets
                .Include(item => item.CategoryRecord)
                .Include(item => item.LocationRecord)
                .Include(item => item.Assignments)
                .SingleAsync(item => item.Id == asset.Id, cancellationToken));
    }

    public async Task<AssetCategoryDto> CreateAssetCategoryAsync(CreateAssetCategoryRequest request, CancellationToken cancellationToken)
    {
        var name = Required(request.Name, "Asset category name");
        if (await writeDbContext.AssetCategories.AnyAsync(item => item.Name == name, cancellationToken))
        {
            throw new InvalidOperationException($"Asset category '{name}' already exists.");
        }

        if (request.DepreciationRate < 0)
        {
            throw new InvalidOperationException("Depreciation rate cannot be negative.");
        }

        var category = new AssetCategory
        {
            Name = name,
            Description = TrimOrNull(request.Description),
            DepreciationRate = request.DepreciationRate,
            MaintenanceCycleDays = Positive(request.MaintenanceCycle, "Maintenance cycle")
        };

        writeDbContext.AssetCategories.Add(category);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Asset Management",
            "Category Created",
            nameof(AssetCategory),
            category.Id,
            category.Name,
            $"Depreciation {category.DepreciationRate:N2}%, cycle {category.MaintenanceCycleDays} days",
            cancellationToken);
        return MapAssetCategory(category);
    }

    public async Task<AssetLocationDto> CreateAssetLocationAsync(CreateAssetLocationRequest request, CancellationToken cancellationToken)
    {
        var name = Required(request.Name, "Asset location name");
        if (await writeDbContext.AssetLocations.AnyAsync(item => item.Name == name, cancellationToken))
        {
            throw new InvalidOperationException($"Asset location '{name}' already exists.");
        }

        EducationUser? responsiblePersonUser = null;
        if (request.ResponsiblePersonId.HasValue)
        {
            responsiblePersonUser = await writeDbContext.EducationUsers
                .FirstOrDefaultAsync(item => item.Id == request.ResponsiblePersonId.Value, cancellationToken)
                ?? throw new InvalidOperationException($"Responsible person '{request.ResponsiblePersonId}' was not found.");
        }

        var location = new AssetLocation
        {
            Name = name,
            LocationType = Required(request.LocationType, "Location type"),
            Building = TrimOrNull(request.Building),
            Floor = TrimOrNull(request.Floor),
            RoomNumber = TrimOrNull(request.RoomNumber),
            ResponsiblePersonId = responsiblePersonUser?.Id,
            ResponsiblePerson = TrimOrNull(request.ResponsiblePerson)
        };

        writeDbContext.AssetLocations.Add(location);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Asset Management",
            "Location Created",
            nameof(AssetLocation),
            location.Id,
            location.Name,
            location.LocationType,
            cancellationToken);
        location.ResponsiblePersonUser = responsiblePersonUser;
        return MapAssetLocation(location);
    }

    public async Task<AssetAssignmentDto> CreateAssetAssignmentAsync(CreateAssetAssignmentRequest request, CancellationToken cancellationToken)
    {
        var asset = await RequireAssetAsync(request.AssetId, cancellationToken);
        var location = request.LocationId.HasValue
            ? await RequireAssetLocationAsync(request.LocationId.Value, cancellationToken)
            : null;
        var assignedAt = request.AssignedAt ?? DateTimeOffset.UtcNow;

        var activeAssignments = await writeDbContext.AssetAssignments
            .Where(item => item.AssetId == asset.Id && item.ReturnedAt == null)
            .ToListAsync(cancellationToken);
        foreach (var activeAssignment in activeAssignments)
        {
            activeAssignment.ReturnedAt = assignedAt;
            activeAssignment.ReturnCondition ??= "Transferred";
        }

        var assignment = new AssetAssignment
        {
            AssetId = asset.Id,
            Asset = asset,
            AssigneeType = Required(request.AssignedToType, "Assigned to type"),
            AssignedToId = request.AssignedToId,
            AssignedTo = Required(request.AssignedTo, "Assigned to"),
            LocationId = location?.Id,
            Location = location,
            AssignedBy = TrimOrNull(request.AssignedBy),
            AssignedAt = assignedAt,
            ExpectedReturnAt = request.ExpectedReturnAt,
            ReturnCondition = TrimOrNull(request.ReturnCondition)
        };

        asset.AssignedTo = assignment.AssignedTo;
        asset.Status = "Assigned";
        if (location is not null)
        {
            asset.LocationId = location.Id;
            asset.Location = location.Name;
        }

        writeDbContext.AssetAssignments.Add(assignment);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Asset Management",
            "Assigned",
            nameof(AssetAssignment),
            assignment.Id,
            asset.Name,
            $"{assignment.AssigneeType}: {assignment.AssignedTo}",
            cancellationToken);
        await UpsertWorkflowFromActivityAsync(
            "Asset Management",
            "Assigned",
            nameof(Asset),
            asset.Id,
            asset.Name,
            $"status: Assigned; {assignment.AssigneeType}: {assignment.AssignedTo}",
            DateTimeOffset.UtcNow,
            cancellationToken);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        return MapAssetAssignment(
            await writeDbContext.AssetAssignments
                .Include(item => item.Asset)
                .Include(item => item.Location)
                .SingleAsync(item => item.Id == assignment.Id, cancellationToken));
    }

    public async Task<AssetMaintenanceDto> CreateAssetMaintenanceAsync(CreateAssetMaintenanceRequest request, CancellationToken cancellationToken)
    {
        var asset = await RequireAssetAsync(request.AssetId, cancellationToken);
        var actualCost = request.ActualCost;
        if (actualCost.HasValue && actualCost.Value < 0)
        {
            throw new InvalidOperationException("Actual cost cannot be negative.");
        }

        var status = Required(request.Status, "Maintenance status");
        var maintenance = new AssetMaintenance
        {
            AssetId = asset.Id,
            Asset = asset,
            IssueTitle = Required(request.IssueTitle, "Issue title"),
            IssueDescription = TrimOrNull(request.IssueDescription),
            Priority = Required(request.Priority, "Maintenance priority"),
            Status = status,
            ReportedAt = request.ReportedAt ?? DateTimeOffset.UtcNow,
            StartedAt = request.StartedAt,
            CompletedAt = request.CompletedAt,
            ActualCost = actualCost
        };

        if (!status.Equals("Completed", StringComparison.OrdinalIgnoreCase)
            && !status.Equals("Closed", StringComparison.OrdinalIgnoreCase))
        {
            asset.Status = "Maintenance";
        }

        writeDbContext.AssetMaintenanceRecords.Add(maintenance);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Asset Management",
            "Maintenance Recorded",
            nameof(AssetMaintenance),
            maintenance.Id,
            asset.Name,
            $"{maintenance.Priority}, {maintenance.Status}",
            cancellationToken);
        await UpsertWorkflowFromActivityAsync(
            "Asset Management",
            "Maintenance Recorded",
            nameof(Asset),
            asset.Id,
            asset.Name,
            $"status: {asset.Status}; {maintenance.Priority}, {maintenance.Status}",
            DateTimeOffset.UtcNow,
            cancellationToken);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        return MapAssetMaintenance(
            await writeDbContext.AssetMaintenanceRecords
                .Include(item => item.Asset)
                .SingleAsync(item => item.Id == maintenance.Id, cancellationToken));
    }

    public async Task<AssetDocumentDto> CreateAssetDocumentAsync(CreateAssetDocumentRequest request, CancellationToken cancellationToken)
    {
        var asset = await RequireAssetAsync(request.AssetId, cancellationToken);
        var document = new AssetDocument
        {
            AssetId = asset.Id,
            Asset = asset,
            DocumentType = Required(request.DocumentType, "Document type"),
            FileName = Required(request.FileName, "File name"),
            FileUrl = TrimOrNull(request.FileUrl),
            UploadedBy = TrimOrNull(request.UploadedBy),
            UploadedAt = request.UploadedAt ?? DateTimeOffset.UtcNow
        };

        writeDbContext.AssetDocuments.Add(document);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Asset Management",
            "Document Added",
            nameof(AssetDocument),
            document.Id,
            asset.Name,
            document.FileName,
            cancellationToken);
        return MapAssetDocument(
            await writeDbContext.AssetDocuments
                .Include(item => item.Asset)
                .SingleAsync(item => item.Id == document.Id, cancellationToken));
    }

    public async Task<ProcurementVendorDto> CreateProcurementVendorAsync(CreateProcurementVendorRequest request, CancellationToken cancellationToken)
    {
        var name = Required(request.Name, "Vendor name");
        if (await writeDbContext.ProcurementVendors.AnyAsync(item => item.Name == name, cancellationToken))
        {
            throw new InvalidOperationException($"Vendor '{name}' already exists.");
        }

        var vendor = new ProcurementVendor
        {
            Name = name,
            ContactPerson = TrimOrNull(request.ContactPerson),
            Email = TrimOrNull(request.Email),
            Phone = TrimOrNull(request.Phone),
            Address = TrimOrNull(request.Address),
            Status = Required(request.Status, "Vendor status")
        };

        writeDbContext.ProcurementVendors.Add(vendor);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Procurement Management",
            "Vendor Created",
            nameof(ProcurementVendor),
            vendor.Id,
            vendor.Name,
            vendor.Status,
            cancellationToken);

        return MapProcurementVendor(vendor);
    }

    public async Task<ProcurementRequestDto> CreateProcurementRequestAsync(CreateProcurementRequestRequest request, CancellationToken cancellationToken)
    {
        var requestNumber = Required(request.RequestNumber, "Request number");
        if (await writeDbContext.ProcurementRequests.AnyAsync(item => item.RequestNumber == requestNumber, cancellationToken))
        {
            throw new InvalidOperationException($"Procurement request number '{requestNumber}' is already used.");
        }

        var requestedDate = request.RequestedDate == default
            ? DateOnly.FromDateTime(DateTime.UtcNow)
            : request.RequestedDate;
        if (request.RequiredByDate.HasValue && request.RequiredByDate.Value < requestedDate)
        {
            throw new InvalidOperationException("Required-by date must be after requested date.");
        }

        ProcurementVendor? vendor = null;
        if (request.VendorId.HasValue)
        {
            vendor = await RequireProcurementVendorAsync(request.VendorId.Value, cancellationToken);
        }

        AssetCategory? category = null;
        if (request.AssetCategoryId.HasValue)
        {
            category = await RequireAssetCategoryAsync(request.AssetCategoryId.Value, cancellationToken);
        }

        Asset? asset = null;
        if (request.AssetId.HasValue)
        {
            asset = await RequireAssetAsync(request.AssetId.Value, cancellationToken);
        }

        var procurementRequest = new ProcurementRequest
        {
            RequestNumber = requestNumber,
            Title = Required(request.Title, "Request title"),
            Description = TrimOrNull(request.Description),
            RequestedBy = Required(request.RequestedBy, "Requested by"),
            RequestedDate = requestedDate,
            RequiredByDate = request.RequiredByDate,
            Priority = Required(request.Priority, "Priority"),
            Status = Required(request.Status, "Request status"),
            EstimatedCost = NonNegativeDecimal(request.EstimatedCost, "Estimated cost"),
            VendorId = vendor?.Id,
            Vendor = vendor,
            AssetCategoryId = category?.Id,
            AssetCategory = category,
            AssetId = asset?.Id,
            Asset = asset,
            ApprovedBy = TrimOrNull(request.ApprovedBy),
            ApprovedDate = request.ApprovedDate
        };

        writeDbContext.ProcurementRequests.Add(procurementRequest);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Procurement Management",
            "Request Created",
            nameof(ProcurementRequest),
            procurementRequest.Id,
            procurementRequest.Title,
            $"{procurementRequest.RequestNumber}, {procurementRequest.Status}, {procurementRequest.Priority}",
            cancellationToken);

        return MapProcurementRequest(
            await writeDbContext.ProcurementRequests
                .Include(item => item.Vendor)
                .Include(item => item.AssetCategory)
                .Include(item => item.Asset)
                .SingleAsync(item => item.Id == procurementRequest.Id, cancellationToken));
    }

    public async Task<PurchaseOrderDto> CreatePurchaseOrderAsync(CreatePurchaseOrderRequest request, CancellationToken cancellationToken)
    {
        var orderNumber = Required(request.OrderNumber, "Order number");
        if (await writeDbContext.PurchaseOrders.AnyAsync(item => item.OrderNumber == orderNumber, cancellationToken))
        {
            throw new InvalidOperationException($"Purchase order number '{orderNumber}' is already used.");
        }

        var procurementRequest = await RequireProcurementRequestAsync(request.ProcurementRequestId, cancellationToken);
        var vendor = await RequireProcurementVendorAsync(request.VendorId, cancellationToken);
        var orderDate = request.OrderDate == default
            ? DateOnly.FromDateTime(DateTime.UtcNow)
            : request.OrderDate;
        if (request.ExpectedDeliveryDate.HasValue && request.ExpectedDeliveryDate.Value < orderDate)
        {
            throw new InvalidOperationException("Expected delivery date must be after order date.");
        }

        var order = new PurchaseOrder
        {
            OrderNumber = orderNumber,
            ProcurementRequestId = procurementRequest.Id,
            ProcurementRequest = procurementRequest,
            VendorId = vendor.Id,
            Vendor = vendor,
            OrderDate = orderDate,
            ExpectedDeliveryDate = request.ExpectedDeliveryDate,
            Status = Required(request.Status, "Order status"),
            TotalAmount = NonNegativeDecimal(request.TotalAmount, "Total amount"),
            Notes = TrimOrNull(request.Notes)
        };

        writeDbContext.PurchaseOrders.Add(order);
        procurementRequest.Status = "Ordered";
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Procurement Management",
            "Purchase Order Created",
            nameof(PurchaseOrder),
            order.Id,
            order.OrderNumber,
            $"{vendor.Name}, {order.Status}",
            cancellationToken);
        await UpsertWorkflowFromActivityAsync(
            "Procurement Management",
            "Purchase Order Created",
            nameof(ProcurementRequest),
            procurementRequest.Id,
            procurementRequest.Title,
            $"status: {procurementRequest.Status}; order: {order.OrderNumber}",
            DateTimeOffset.UtcNow,
            cancellationToken);
        await writeDbContext.SaveChangesAsync(cancellationToken);

        return MapPurchaseOrder(
            await writeDbContext.PurchaseOrders
                .Include(item => item.ProcurementRequest)
                .Include(item => item.Vendor)
                .Include(item => item.Items)
                .SingleAsync(item => item.Id == order.Id, cancellationToken));
    }

    public async Task<PurchaseOrderItemDto> CreatePurchaseOrderItemAsync(CreatePurchaseOrderItemRequest request, CancellationToken cancellationToken)
    {
        var order = await writeDbContext.PurchaseOrders
            .Include(item => item.Items)
            .FirstOrDefaultAsync(item => item.Id == request.PurchaseOrderId, cancellationToken)
            ?? throw new InvalidOperationException($"Purchase order '{request.PurchaseOrderId}' was not found.");

        var quantity = Positive(request.Quantity, "Quantity");
        var unitCost = PositiveDecimal(request.UnitCost, "Unit cost");
        var item = new PurchaseOrderItem
        {
            PurchaseOrderId = order.Id,
            PurchaseOrder = order,
            ItemName = Required(request.ItemName, "Item name"),
            Quantity = quantity,
            UnitCost = unitCost,
            LineTotal = quantity * unitCost
        };

        order.TotalAmount += item.LineTotal;
        writeDbContext.PurchaseOrderItems.Add(item);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        await RecordActivityAsync(
            "Procurement Management",
            "Order Item Added",
            nameof(PurchaseOrderItem),
            item.Id,
            item.ItemName,
            $"{order.OrderNumber}, {quantity} x {unitCost:N2}",
            cancellationToken);

        return MapPurchaseOrderItem(
            await writeDbContext.PurchaseOrderItems
                .Include(row => row.PurchaseOrder)
                .SingleAsync(row => row.Id == item.Id, cancellationToken));
    }

    public async Task<IReadOnlyCollection<WorkflowInstanceDto>> GetWorkflowInstancesAsync(CancellationToken cancellationToken)
    {
        var workflows = await readDbContext.WorkflowInstances
            .Include(item => item.Definition)
            .Include(item => item.CurrentStep)
            .Include(item => item.History)
            .OrderByDescending(item => item.UpdatedAt)
            .ThenByDescending(item => item.CreatedAt)
            .Take(120)
            .ToListAsync(cancellationToken);

        return workflows.Select(MapWorkflowInstance).ToList();
    }

    public async Task<WorkflowInstanceDto> GetWorkflowInstanceAsync(int id, CancellationToken cancellationToken)
    {
        var workflow = await readDbContext.WorkflowInstances
            .Include(item => item.Definition)
            .Include(item => item.CurrentStep)
            .Include(item => item.History)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Workflow instance '{id}' was not found.");

        return MapWorkflowInstance(workflow);
    }

    public async Task<WorkflowInstanceDto> CreateWorkflowAsync(CreateWorkflowRequest request, CancellationToken cancellationToken)
    {
        var definition = await ResolveWorkflowDefinitionAsync(
            request.WorkflowDefinitionKey,
            request.Module,
            request.EntityType,
            cancellationToken);
        var module = TrimOrNull(request.Module) ?? definition?.Module ?? throw new InvalidOperationException("Workflow module is required.");
        var entityType = TrimOrNull(request.EntityType) ?? definition?.EntityType ?? "Workflow";
        var title = Required(request.Title, "Workflow title");
        var status = TrimOrNull(request.Status)
            ?? definition?.Steps.FirstOrDefault(item => item.IsStart)?.Name
            ?? "Open";
        var currentStep = definition is null ? null : ResolveWorkflowStep(definition, status);
        if (currentStep is not null)
        {
            status = currentStep.Name;
        }

        var workflowKey = TrimOrNull(request.WorkflowKey)
            ?? BuildWorkflowKey(definition?.Key ?? module, entityType, request.EntityId);
        if (await writeDbContext.WorkflowInstances.AnyAsync(item => item.WorkflowKey == workflowKey, cancellationToken))
        {
            throw new InvalidOperationException($"Workflow '{workflowKey}' already exists.");
        }

        var now = DateTimeOffset.UtcNow;
        var workflow = new WorkflowInstance
        {
            Definition = definition,
            WorkflowDefinitionId = definition?.Id,
            WorkflowKey = workflowKey,
            Module = module,
            EntityType = entityType,
            EntityId = request.EntityId,
            CurrentStep = currentStep,
            CurrentStepId = currentStep?.Id,
            Title = title,
            Status = status,
            RequestedBy = TrimOrNull(request.RequestedBy),
            AssignedTo = TrimOrNull(request.AssignedTo),
            CreatedAt = now,
            UpdatedAt = now,
            DueAt = request.DueAt,
            CompletedAt = currentStep?.IsTerminal == true ? now : null
        };

        workflow.History.Add(new WorkflowHistory
        {
            Instance = workflow,
            ToStatus = status,
            Action = "Created",
            Actor = workflow.RequestedBy,
            Notes = TrimOrNull(request.Notes),
            CreatedAt = now
        });

        writeDbContext.WorkflowInstances.Add(workflow);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        return await ReloadWorkflowAsync(workflow.Id, cancellationToken);
    }

    public async Task<WorkflowInstanceDto> TransitionWorkflowAsync(int id, TransitionWorkflowRequest request, CancellationToken cancellationToken)
    {
        var workflow = await writeDbContext.WorkflowInstances
            .Include(item => item.Definition)
                .ThenInclude(item => item!.Steps)
            .Include(item => item.Definition)
                .ThenInclude(item => item!.Transitions)
                    .ThenInclude(item => item.FromStep)
            .Include(item => item.Definition)
                .ThenInclude(item => item!.Transitions)
                    .ThenInclude(item => item.ToStep)
            .Include(item => item.CurrentStep)
            .Include(item => item.History)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Workflow instance '{id}' was not found.");

        var action = Required(request.Action ?? request.Status, "Workflow action");
        var previousStatus = workflow.Status;
        var nextStep = ResolveTransitionStep(workflow, action, request.Status);
        var nextStatus = TrimOrNull(request.Status) ?? nextStep?.Name ?? action;
        if (nextStep is not null)
        {
            nextStatus = nextStep.Name;
        }

        var now = DateTimeOffset.UtcNow;
        workflow.Status = nextStatus;
        workflow.CurrentStep = nextStep ?? workflow.CurrentStep;
        workflow.CurrentStepId = nextStep?.Id ?? workflow.CurrentStepId;
        workflow.AssignedTo = TrimOrNull(request.AssignedTo) ?? workflow.AssignedTo;
        workflow.DueAt = request.DueAt ?? workflow.DueAt;
        workflow.UpdatedAt = now;
        workflow.CompletedAt = nextStep?.IsTerminal == true ? now : workflow.CompletedAt;
        workflow.History.Add(new WorkflowHistory
        {
            Instance = workflow,
            FromStatus = previousStatus,
            ToStatus = nextStatus,
            Action = action,
            Actor = TrimOrNull(request.Actor),
            Notes = TrimOrNull(request.Notes),
            CreatedAt = now
        });

        await writeDbContext.SaveChangesAsync(cancellationToken);
        return await ReloadWorkflowAsync(workflow.Id, cancellationToken);
    }

    private async Task RecordActivityAsync(
        string module,
        string action,
        string entityType,
        int? entityId,
        string title,
        string? details,
        CancellationToken cancellationToken)
    {
        var now = DateTimeOffset.UtcNow;
        writeDbContext.EducationActivities.Add(new EducationActivity
        {
            Module = Required(module, "Activity module"),
            Action = Required(action, "Activity action"),
            EntityType = Required(entityType, "Activity entity type"),
            EntityId = entityId,
            Title = Required(title, "Activity title"),
            Details = TrimOrNull(details),
            CreatedAt = now
        });

        await UpsertWorkflowFromActivityAsync(module, action, entityType, entityId, title, details, now, cancellationToken);
        await writeDbContext.SaveChangesAsync(cancellationToken);
    }

    private async Task UpsertWorkflowFromActivityAsync(
        string module,
        string action,
        string entityType,
        int? entityId,
        string title,
        string? details,
        DateTimeOffset now,
        CancellationToken cancellationToken)
    {
        if (entityId is null)
        {
            return;
        }

        var definition = await ResolveWorkflowDefinitionAsync(null, module, entityType, cancellationToken);
        if (definition is null)
        {
            return;
        }

        var workflowKey = BuildWorkflowKey(definition.Key, entityType, entityId);
        var status = WorkflowStatusFromActivity(definition, action, details);
        var step = ResolveWorkflowStep(definition, status);
        if (step is not null)
        {
            status = step.Name;
        }

        var workflow = await writeDbContext.WorkflowInstances
            .Include(item => item.History)
            .FirstOrDefaultAsync(item => item.WorkflowKey == workflowKey, cancellationToken);

        if (workflow is null)
        {
            workflow = new WorkflowInstance
            {
                Definition = definition,
                WorkflowDefinitionId = definition.Id,
                WorkflowKey = workflowKey,
                Module = definition.Module,
                EntityType = definition.EntityType,
                EntityId = entityId,
                CurrentStep = step,
                CurrentStepId = step?.Id,
                Title = title,
                Status = status,
                RequestedBy = "System",
                AssignedTo = null,
                CreatedAt = now,
                UpdatedAt = now,
                CompletedAt = step?.IsTerminal == true ? now : null
            };
            writeDbContext.WorkflowInstances.Add(workflow);
        }
        else
        {
            workflow.CurrentStep = step ?? workflow.CurrentStep;
            workflow.CurrentStepId = step?.Id ?? workflow.CurrentStepId;
            workflow.Title = title;
            workflow.Status = status;
            workflow.UpdatedAt = now;
            workflow.CompletedAt = step?.IsTerminal == true ? now : workflow.CompletedAt;
        }

        workflow.History.Add(new WorkflowHistory
        {
            Instance = workflow,
            FromStatus = workflow.History.OrderByDescending(item => item.CreatedAt).FirstOrDefault()?.ToStatus,
            ToStatus = status,
            Action = action,
            Actor = "System",
            Notes = TrimOrNull(details),
            CreatedAt = now
        });
    }

    private async Task<WorkflowDefinition?> ResolveWorkflowDefinitionAsync(
        string? workflowDefinitionKey,
        string? module,
        string? entityType,
        CancellationToken cancellationToken)
    {
        var query = writeDbContext.WorkflowDefinitions
            .Include(item => item.Steps)
            .Include(item => item.Transitions)
                .ThenInclude(item => item.FromStep)
            .Include(item => item.Transitions)
                .ThenInclude(item => item.ToStep)
            .AsQueryable();

        var key = TrimOrNull(workflowDefinitionKey);
        if (key is not null)
        {
            return await query.FirstOrDefaultAsync(
                item => item.IsActive && item.Key == key,
                cancellationToken);
        }

        var normalizedModule = TrimOrNull(module);
        var normalizedEntityType = TrimOrNull(entityType);
        if (normalizedModule is null || normalizedEntityType is null)
        {
            return null;
        }

        return await query.FirstOrDefaultAsync(
            item => item.IsActive
                && item.Module == normalizedModule
                && item.EntityType == normalizedEntityType,
            cancellationToken);
    }

    private async Task<WorkflowInstanceDto> ReloadWorkflowAsync(int id, CancellationToken cancellationToken)
    {
        var workflow = await readDbContext.WorkflowInstances
            .Include(item => item.Definition)
            .Include(item => item.CurrentStep)
            .Include(item => item.History)
            .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Workflow instance '{id}' was not found.");

        return MapWorkflowInstance(workflow);
    }

    private static WorkflowStep? ResolveTransitionStep(WorkflowInstance workflow, string action, string? requestedStatus)
    {
        if (workflow.Definition is null)
        {
            return null;
        }

        var status = TrimOrNull(requestedStatus);
        if (status is not null)
        {
            return ResolveWorkflowStep(workflow.Definition, status);
        }

        var transition = workflow.Definition.Transitions
            .FirstOrDefault(item =>
                (item.FromStepId == workflow.CurrentStepId || item.FromStep?.Id == workflow.CurrentStepId)
                && item.Action.Equals(action, StringComparison.OrdinalIgnoreCase));

        return transition?.ToStep ?? ResolveWorkflowStep(workflow.Definition, action);
    }

    private static WorkflowStep? ResolveWorkflowStep(WorkflowDefinition definition, string status)
    {
        var normalized = status.Trim();
        return definition.Steps.FirstOrDefault(item =>
                item.Code.Equals(normalized, StringComparison.OrdinalIgnoreCase) ||
                item.Name.Equals(normalized, StringComparison.OrdinalIgnoreCase))
            ?? definition.Steps.FirstOrDefault(item => item.IsStart)
            ?? definition.Steps.OrderBy(item => item.SortOrder).FirstOrDefault();
    }

    private static string WorkflowStatusFromActivity(WorkflowDefinition definition, string action, string? details)
    {
        var detailStatus = ExtractStatusFromDetails(details);
        if (detailStatus is not null)
        {
            return detailStatus;
        }

        return action.Trim() switch
        {
            "Created" => definition.Steps.FirstOrDefault(item => item.IsStart)?.Name ?? "Open",
            "Status Updated" => definition.Steps.FirstOrDefault(item => item.IsStart)?.Name ?? "Updated",
            "Submitted" => "Submitted",
            "Submission Updated" => "Submitted",
            "Payment Recorded" => "Partially Paid",
            "Settled" => "Paid",
            "Assigned" => "Assigned",
            "Maintenance Recorded" => "Maintenance",
            "Purchase Order Created" => "Ordered",
            "Order Item Added" => "Ordered",
            "Sent" => "Completed",
            "Returned" => "Returned",
            _ => action
        };
    }

    private static string? ExtractStatusFromDetails(string? details)
    {
        var value = TrimOrNull(details);
        if (value is null)
        {
            return null;
        }

        const string marker = "status:";
        var index = value.IndexOf(marker, StringComparison.OrdinalIgnoreCase);
        if (index < 0)
        {
            return null;
        }

        var status = value[(index + marker.Length)..]
            .Split([',', ';'], StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .FirstOrDefault();

        return TrimOrNull(status);
    }

    private static string BuildWorkflowKey(string scope, string entityType, int? entityId)
    {
        var entityPart = entityId?.ToString() ?? Guid.NewGuid().ToString("N");
        return $"{NormalizeWorkflowKeyPart(scope)}:{NormalizeWorkflowKeyPart(entityType)}:{entityPart}";
    }

    private static string NormalizeWorkflowKeyPart(string value)
    {
        var chars = value.Trim().ToLowerInvariant()
            .Select(item => char.IsLetterOrDigit(item) ? item : '-')
            .ToArray();
        return new string(chars).Trim('-');
    }

    private async Task<AcademicYear> RequireAcademicYearAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.AcademicYears.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Academic year '{id}' was not found.");
    }

    private async Task<Room> RequireRoomAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.Rooms.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Room '{id}' was not found.");
    }

    private async Task<SchoolClass> RequireClassAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.Classes.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Class '{id}' was not found.");
    }

    private async Task<Subject> RequireSubjectAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.Subjects.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Subject '{id}' was not found.");
    }

    private async Task<Teacher> RequireTeacherAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.Teachers.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Teacher '{id}' was not found.");
    }

    private async Task<Assignment> RequireAssignmentAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.Assignments.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Assignment '{id}' was not found.");
    }

    private async Task<Student> RequireStudentAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.Students.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Student '{id}' was not found.");
    }

    private async Task<AssetCategory> RequireAssetCategoryAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.AssetCategories.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Asset category '{id}' was not found.");
    }

    private async Task<Asset> RequireAssetAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.Assets.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Asset '{id}' was not found.");
    }

    private async Task<AssetLocation> RequireAssetLocationAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.AssetLocations.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Asset location '{id}' was not found.");
    }

    private async Task EnsureCommunicationTargetsAsync(
        CreateCommunicationMessageRequest request,
        CancellationToken cancellationToken)
    {
        if (request.CreatedByUserId.HasValue
            && !await writeDbContext.EducationUsers.AnyAsync(item => item.Id == request.CreatedByUserId.Value, cancellationToken))
        {
            throw new InvalidOperationException($"User '{request.CreatedByUserId}' was not found.");
        }

        if (request.ClassId.HasValue
            && !await writeDbContext.Classes.AnyAsync(item => item.Id == request.ClassId.Value, cancellationToken))
        {
            throw new InvalidOperationException($"Class '{request.ClassId}' was not found.");
        }

        if (request.SectionId.HasValue
            && !await writeDbContext.Sections.AnyAsync(item => item.Id == request.SectionId.Value, cancellationToken))
        {
            throw new InvalidOperationException($"Section '{request.SectionId}' was not found.");
        }

        if (request.TransportRouteId.HasValue
            && !await writeDbContext.TransportRoutes.AnyAsync(item => item.Id == request.TransportRouteId.Value, cancellationToken))
        {
            throw new InvalidOperationException($"Transport route '{request.TransportRouteId}' was not found.");
        }
    }

    private async Task EnsureNoticeTargetsAsync(
        CreateNoticeEventRequest request,
        CancellationToken cancellationToken)
    {
        if (request.CreatedByUserId.HasValue
            && !await writeDbContext.EducationUsers.AnyAsync(item => item.Id == request.CreatedByUserId.Value, cancellationToken))
        {
            throw new InvalidOperationException($"User '{request.CreatedByUserId}' was not found.");
        }

        if (request.ClassId.HasValue
            && !await writeDbContext.Classes.AnyAsync(item => item.Id == request.ClassId.Value, cancellationToken))
        {
            throw new InvalidOperationException($"Class '{request.ClassId}' was not found.");
        }

        if (request.SectionId.HasValue
            && !await writeDbContext.Sections.AnyAsync(item => item.Id == request.SectionId.Value, cancellationToken))
        {
            throw new InvalidOperationException($"Section '{request.SectionId}' was not found.");
        }
    }

    private async Task<List<CommunicationMessageRecipient>> BuildCommunicationRecipientsAsync(
        CommunicationMessage message,
        string audience,
        string messageStatus,
        CancellationToken cancellationToken)
    {
        var normalizedAudience = audience.Trim().ToUpperInvariant();
        var recipients = new List<CommunicationMessageRecipient>();
        var recipientKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        if (normalizedAudience is "ALL" or "STUDENTS")
        {
            await AddStudentCommunicationRecipientsAsync(message, messageStatus, recipients, recipientKeys, cancellationToken);
        }

        if (normalizedAudience is "ALL" or "PARENTS")
        {
            await AddParentCommunicationRecipientsAsync(message, messageStatus, recipients, recipientKeys, cancellationToken);
        }

        if (normalizedAudience is "ALL" or "TEACHERS" or "STAFF")
        {
            await AddTeacherCommunicationRecipientsAsync(messageStatus, recipients, recipientKeys, cancellationToken);
        }

        if (normalizedAudience is "ALL" or "USERS" or "USER ADMIN")
        {
            await AddUserCommunicationRecipientsAsync(messageStatus, recipients, recipientKeys, cancellationToken);
        }

        if (normalizedAudience is "TRANSPORT")
        {
            await AddTransportCommunicationRecipientsAsync(message, messageStatus, recipients, recipientKeys, cancellationToken);
        }

        return recipients;
    }

    private async Task AddStudentCommunicationRecipientsAsync(
        CommunicationMessage message,
        string messageStatus,
        ICollection<CommunicationMessageRecipient> recipients,
        ISet<string> recipientKeys,
        CancellationToken cancellationToken)
    {
        var query = writeDbContext.Students
            .Include(item => item.Section)
            .AsQueryable();

        if (message.SectionId.HasValue)
        {
            query = query.Where(item => item.SectionId == message.SectionId.Value);
        }
        else if (message.ClassId.HasValue)
        {
            query = query.Where(item => item.Section != null && item.Section.ClassId == message.ClassId.Value);
        }

        foreach (var student in await query.OrderBy(item => item.LastName).ThenBy(item => item.FirstName).ToListAsync(cancellationToken))
        {
            AddCommunicationRecipient(
                recipients,
                recipientKeys,
                $"student:{student.Id}",
                new CommunicationMessageRecipient
                {
                    StudentId = student.Id,
                    RecipientName = StudentName(student),
                    RecipientEmail = student.Email,
                    RecipientPhone = student.Phone,
                    DeliveryStatus = DeliveryStatus(messageStatus),
                    DeliveredAt = DeliveredAt(messageStatus)
                });
        }
    }

    private async Task AddParentCommunicationRecipientsAsync(
        CommunicationMessage message,
        string messageStatus,
        ICollection<CommunicationMessageRecipient> recipients,
        ISet<string> recipientKeys,
        CancellationToken cancellationToken)
    {
        var query = writeDbContext.StudentParents
            .Include(item => item.Parent)
            .Include(item => item.Student)
                .ThenInclude(item => item!.Section)
            .AsQueryable();

        if (message.SectionId.HasValue)
        {
            query = query.Where(item => item.Student != null && item.Student.SectionId == message.SectionId.Value);
        }
        else if (message.ClassId.HasValue)
        {
            query = query.Where(item => item.Student != null && item.Student.Section != null && item.Student.Section.ClassId == message.ClassId.Value);
        }

        foreach (var link in await query.OrderBy(item => item.Parent!.LastName).ThenBy(item => item.Parent!.FirstName).ToListAsync(cancellationToken))
        {
            if (link.Parent is null)
            {
                continue;
            }

            AddCommunicationRecipient(
                recipients,
                recipientKeys,
                $"parent:{link.Parent.Id}",
                new CommunicationMessageRecipient
                {
                    ParentId = link.Parent.Id,
                    RecipientName = ParentName(link.Parent),
                    RecipientEmail = link.Parent.Email,
                    RecipientPhone = link.Parent.Phone,
                    DeliveryStatus = DeliveryStatus(messageStatus),
                    DeliveredAt = DeliveredAt(messageStatus)
                });
        }
    }

    private async Task AddTeacherCommunicationRecipientsAsync(
        string messageStatus,
        ICollection<CommunicationMessageRecipient> recipients,
        ISet<string> recipientKeys,
        CancellationToken cancellationToken)
    {
        var teachers = await writeDbContext.Teachers
            .OrderBy(item => item.LastName)
            .ThenBy(item => item.FirstName)
            .ToListAsync(cancellationToken);

        foreach (var teacher in teachers)
        {
            AddCommunicationRecipient(
                recipients,
                recipientKeys,
                $"teacher:{teacher.Id}",
                new CommunicationMessageRecipient
                {
                    TeacherId = teacher.Id,
                    RecipientName = $"{teacher.FirstName} {teacher.LastName}",
                    RecipientEmail = teacher.Email,
                    RecipientPhone = teacher.Phone,
                    DeliveryStatus = DeliveryStatus(messageStatus),
                    DeliveredAt = DeliveredAt(messageStatus)
                });
        }
    }

    private async Task AddUserCommunicationRecipientsAsync(
        string messageStatus,
        ICollection<CommunicationMessageRecipient> recipients,
        ISet<string> recipientKeys,
        CancellationToken cancellationToken)
    {
        var users = await writeDbContext.EducationUsers
            .OrderBy(item => item.Name)
            .ToListAsync(cancellationToken);

        foreach (var user in users)
        {
            AddCommunicationRecipient(
                recipients,
                recipientKeys,
                $"user:{user.Id}",
                new CommunicationMessageRecipient
                {
                    UserId = user.Id,
                    RecipientName = user.Name,
                    RecipientEmail = user.Email,
                    DeliveryStatus = DeliveryStatus(messageStatus),
                    DeliveredAt = DeliveredAt(messageStatus)
                });
        }
    }

    private async Task AddTransportCommunicationRecipientsAsync(
        CommunicationMessage message,
        string messageStatus,
        ICollection<CommunicationMessageRecipient> recipients,
        ISet<string> recipientKeys,
        CancellationToken cancellationToken)
    {
        var query = writeDbContext.StudentTransportAssignments
            .Include(item => item.Student)
            .AsQueryable();

        if (message.TransportRouteId.HasValue)
        {
            query = query.Where(item => item.TransportRouteId == message.TransportRouteId.Value);
        }

        foreach (var assignment in await query.OrderBy(item => item.Student!.LastName).ThenBy(item => item.Student!.FirstName).ToListAsync(cancellationToken))
        {
            if (assignment.Student is null)
            {
                continue;
            }

            AddCommunicationRecipient(
                recipients,
                recipientKeys,
                $"student:{assignment.Student.Id}",
                new CommunicationMessageRecipient
                {
                    StudentId = assignment.Student.Id,
                    RecipientName = StudentName(assignment.Student),
                    RecipientEmail = assignment.Student.Email,
                    RecipientPhone = assignment.Student.Phone,
                    DeliveryStatus = DeliveryStatus(messageStatus),
                    DeliveredAt = DeliveredAt(messageStatus)
                });
        }
    }

    private async Task<Parent> RequireParentAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.Parents.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Parent '{id}' was not found.");
    }

    private async Task<Exam> RequireExamAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.Exams.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Exam '{id}' was not found.");
    }

    private async Task<FeeType> RequireFeeTypeAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.FeeTypes.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Fee type '{id}' was not found.");
    }

    private async Task<LibraryBook> RequireLibraryBookAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.LibraryBooks.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Library book '{id}' was not found.");
    }

    private async Task<TransportRoute> RequireTransportRouteAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.TransportRoutes.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Transport route '{id}' was not found.");
    }

    private async Task<ProcurementVendor> RequireProcurementVendorAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.ProcurementVendors.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Procurement vendor '{id}' was not found.");
    }

    private async Task<ProcurementRequest> RequireProcurementRequestAsync(int id, CancellationToken cancellationToken)
    {
        return await writeDbContext.ProcurementRequests.FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException($"Procurement request '{id}' was not found.");
    }

    private async Task<AssetCategory> EnsureAssetCategoryAsync(string name, CancellationToken cancellationToken)
    {
        var normalizedName = Required(name, "Asset category");
        var category = await writeDbContext.AssetCategories
            .FirstOrDefaultAsync(item => item.Name == normalizedName, cancellationToken);

        if (category is not null)
        {
            return category;
        }

        category = new AssetCategory
        {
            Name = normalizedName,
            Description = $"{normalizedName} assets",
            DepreciationRate = 10m,
            MaintenanceCycleDays = 180
        };

        writeDbContext.AssetCategories.Add(category);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        return category;
    }

    private async Task<AssetLocation> EnsureAssetLocationAsync(string name, CancellationToken cancellationToken)
    {
        var normalizedName = Required(name, "Asset location");
        var location = await writeDbContext.AssetLocations
            .FirstOrDefaultAsync(item => item.Name == normalizedName, cancellationToken);

        if (location is not null)
        {
            return location;
        }

        location = new AssetLocation
        {
            Name = normalizedName,
            LocationType = "School Area"
        };

        writeDbContext.AssetLocations.Add(location);
        await writeDbContext.SaveChangesAsync(cancellationToken);
        return location;
    }

    private static TeacherDto MapTeacher(Teacher teacher)
    {
        return new TeacherDto(
            teacher.Id,
            teacher.EmployeeNo,
            teacher.FirstName,
            teacher.LastName,
            $"{teacher.FirstName} {teacher.LastName}",
            teacher.Email,
            teacher.Phone,
            teacher.Qualification);
    }

    private static ParentDto MapParent(Parent parent)
    {
        return new ParentDto(
            parent.Id,
            parent.FirstName,
            parent.LastName,
            ParentName(parent),
            parent.Email,
            parent.Phone,
            parent.Address);
    }

    private static AdmissionApplicationDto MapAdmissionApplication(AdmissionApplication application, SchoolClass schoolClass)
    {
        return new AdmissionApplicationDto(
            application.Id,
            application.ApplicationNo,
            application.ApplicantName,
            application.GuardianName,
            application.Email,
            application.Phone,
            schoolClass.Id,
            schoolClass.Name,
            application.ApplicationDate,
            application.Status,
            application.Notes);
    }

    private static TransportRouteDto MapTransportRoute(TransportRoute route, int assignedStudents)
    {
        return new TransportRouteDto(
            route.Id,
            route.RouteCode,
            route.Name,
            route.Vehicle?.VehicleNo ?? route.VehicleNo,
            route.Driver?.FullName ?? route.DriverName,
            route.Driver?.Phone ?? route.DriverPhone,
            route.Capacity,
            route.Status,
            assignedStudents);
    }

    private static TransportDriverDto MapTransportDriver(TransportDriver driver)
    {
        return new TransportDriverDto(
            driver.Id,
            driver.FullName,
            driver.Phone,
            driver.LicenseNo,
            driver.LicenseExpiry,
            driver.Status);
    }

    private static TransportVehicleDto MapTransportVehicle(TransportVehicle vehicle)
    {
        return new TransportVehicleDto(
            vehicle.Id,
            vehicle.VehicleNo,
            vehicle.PlateNo,
            vehicle.Model,
            vehicle.Capacity,
            vehicle.Status);
    }

    private static StudentTransportAssignmentDto MapTransportAssignment(
        StudentTransportAssignment assignment,
        Student student,
        TransportRoute route)
    {
        return new StudentTransportAssignmentDto(
            assignment.Id,
            student.Id,
            StudentName(student),
            route.Id,
            route.Name,
            assignment.PickupPoint,
            assignment.DropoffPoint,
            assignment.FeeAmount,
            assignment.StartDate,
            assignment.Status);
    }

    private static CommunicationMessageDto MapCommunicationMessage(CommunicationMessage message)
    {
        return new CommunicationMessageDto(
            message.Id,
            message.CreatedByUserId,
            message.CreatedByUser?.Name,
            message.ClassId,
            message.Class?.Name,
            message.SectionId,
            message.Section?.Name,
            message.TransportRouteId,
            message.TransportRoute?.Name,
            message.Channel,
            message.Audience,
            message.Subject,
            message.Body,
            message.RecipientCount,
            message.Status,
            message.ScheduledAt,
            message.SentAt,
            message.Recipients
                .OrderBy(recipient => recipient.Id)
                .Select(MapCommunicationRecipient)
                .ToList());
    }

    private static CommunicationMessageRecipientDto MapCommunicationRecipient(CommunicationMessageRecipient recipient)
    {
        return new CommunicationMessageRecipientDto(
            recipient.Id,
            recipient.StudentId,
            recipient.Student == null ? null : StudentName(recipient.Student),
            recipient.ParentId,
            recipient.Parent == null ? null : ParentName(recipient.Parent),
            recipient.TeacherId,
            recipient.Teacher == null ? null : $"{recipient.Teacher.FirstName} {recipient.Teacher.LastName}",
            recipient.UserId,
            recipient.User?.Name,
            recipient.RecipientName,
            recipient.RecipientEmail,
            recipient.RecipientPhone,
            recipient.DeliveryStatus,
            recipient.DeliveredAt);
    }

    private static LibraryBookDto MapLibraryBook(LibraryBook book)
    {
        return new LibraryBookDto(
            book.Id,
            book.Isbn,
            book.Title,
            book.Author,
            book.Category,
            book.CopiesTotal,
            book.CopiesAvailable,
            book.Status);
    }

    private static LibraryLoanDto MapLibraryLoan(LibraryLoan loan, LibraryBook book, Student student)
    {
        return new LibraryLoanDto(
            loan.Id,
            book.Id,
            book.Title,
            student.Id,
            StudentName(student),
            loan.IssueDate,
            loan.DueDate,
            loan.ReturnDate,
            loan.Status);
    }

    private static NoticeEventDto MapNoticeEvent(NoticeEvent noticeEvent)
    {
        return new NoticeEventDto(
            noticeEvent.Id,
            noticeEvent.CreatedByUserId,
            noticeEvent.CreatedByUser?.Name,
            noticeEvent.ClassId,
            noticeEvent.Class?.Name,
            noticeEvent.SectionId,
            noticeEvent.Section?.Name,
            noticeEvent.Title,
            noticeEvent.Category,
            noticeEvent.Audience,
            noticeEvent.StartDate,
            noticeEvent.EndDate,
            noticeEvent.Status,
            noticeEvent.Description);
    }

    private static AssignmentDto MapAssignment(Assignment assignment)
    {
        return new AssignmentDto(
            assignment.Id,
            assignment.AssignmentNo,
            assignment.Title,
            assignment.Description,
            assignment.ClassId,
            assignment.Class?.Name ?? string.Empty,
            assignment.SectionId,
            assignment.Section?.Name,
            assignment.SubjectId,
            assignment.Subject?.Name ?? string.Empty,
            assignment.TeacherId,
            assignment.Teacher == null ? null : $"{assignment.Teacher.FirstName} {assignment.Teacher.LastName}",
            assignment.AssignedDate,
            assignment.DueDate,
            assignment.TotalMarks,
            assignment.Status,
            assignment.Submissions.Count);
    }

    private static AssignmentSubmissionDto MapAssignmentSubmission(AssignmentSubmission submission)
    {
        return new AssignmentSubmissionDto(
            submission.Id,
            submission.AssignmentId,
            submission.Assignment?.Title ?? string.Empty,
            submission.StudentId,
            submission.Student == null ? string.Empty : StudentName(submission.Student),
            submission.SubmittedAt,
            submission.Status,
            submission.ObtainedMarks,
            submission.Feedback);
    }

    private static AssetDto MapAsset(Asset asset)
    {
        return new AssetDto(
            asset.Id,
            asset.AssetCode,
            asset.Name,
            asset.CategoryRecord?.Name ?? asset.Category,
            asset.Brand,
            asset.Model,
            asset.SerialNumber,
            asset.LocationRecord?.Name ?? asset.Location,
            asset.Assignments
                .Where(assignment => assignment.ReturnedAt == null)
                .OrderByDescending(assignment => assignment.AssignedAt)
                .Select(assignment => assignment.AssignedTo)
                .FirstOrDefault() ?? asset.AssignedTo,
            asset.Status,
            asset.Condition,
            asset.PurchaseDate,
            asset.PurchaseCost,
            asset.CurrentValue,
            asset.WarrantyExpiry,
            asset.NextMaintenanceDate,
            asset.Supplier,
            asset.Notes);
    }

    private static AssetCategoryDto MapAssetCategory(AssetCategory category)
    {
        return new AssetCategoryDto(
            category.Id,
            category.Name,
            category.Description,
            category.DepreciationRate,
            category.MaintenanceCycleDays);
    }

    private static AssetLocationDto MapAssetLocation(AssetLocation location)
    {
        return new AssetLocationDto(
            location.Id,
            location.Name,
            location.LocationType,
            location.Building,
            location.Floor,
            location.RoomNumber,
            location.ResponsiblePersonId,
            location.ResponsiblePersonUser?.Name,
            location.ResponsiblePerson);
    }

    private static AssetAssignmentDto MapAssetAssignment(AssetAssignment assignment)
    {
        return new AssetAssignmentDto(
            assignment.Id,
            assignment.AssetId,
            assignment.Asset?.AssetCode ?? string.Empty,
            assignment.Asset?.Name ?? string.Empty,
            assignment.AssigneeType,
            assignment.AssignedToId,
            assignment.AssignedTo,
            assignment.LocationId,
            assignment.Location?.Name,
            assignment.AssignedBy,
            assignment.AssignedAt,
            assignment.ExpectedReturnAt,
            assignment.ReturnedAt,
            assignment.ReturnCondition);
    }

    private static AssetMaintenanceDto MapAssetMaintenance(AssetMaintenance maintenance)
    {
        return new AssetMaintenanceDto(
            maintenance.Id,
            maintenance.AssetId,
            maintenance.Asset?.AssetCode ?? string.Empty,
            maintenance.Asset?.Name ?? string.Empty,
            maintenance.IssueTitle,
            maintenance.IssueDescription,
            maintenance.Priority,
            maintenance.Status,
            maintenance.ReportedAt,
            maintenance.StartedAt,
            maintenance.CompletedAt,
            maintenance.ActualCost);
    }

    private static AssetDocumentDto MapAssetDocument(AssetDocument document)
    {
        return new AssetDocumentDto(
            document.Id,
            document.AssetId,
            document.Asset?.AssetCode ?? string.Empty,
            document.Asset?.Name ?? string.Empty,
            document.DocumentType,
            document.FileName,
            document.FileUrl,
            document.UploadedBy,
            document.UploadedAt);
    }

    private static ProcurementVendorDto MapProcurementVendor(ProcurementVendor vendor)
    {
        return new ProcurementVendorDto(
            vendor.Id,
            vendor.Name,
            vendor.ContactPerson,
            vendor.Email,
            vendor.Phone,
            vendor.Address,
            vendor.Status);
    }

    private static ProcurementRequestDto MapProcurementRequest(ProcurementRequest request)
    {
        return new ProcurementRequestDto(
            request.Id,
            request.RequestNumber,
            request.Title,
            request.Description,
            request.RequestedBy,
            request.RequestedDate,
            request.RequiredByDate,
            request.Priority,
            request.Status,
            request.EstimatedCost,
            request.VendorId,
            request.Vendor?.Name,
            request.AssetCategoryId,
            request.AssetCategory?.Name,
            request.AssetId,
            request.Asset?.Name,
            request.ApprovedBy,
            request.ApprovedDate);
    }

    private static PurchaseOrderDto MapPurchaseOrder(PurchaseOrder order)
    {
        return new PurchaseOrderDto(
            order.Id,
            order.OrderNumber,
            order.ProcurementRequestId,
            order.ProcurementRequest?.Title ?? string.Empty,
            order.VendorId,
            order.Vendor?.Name ?? string.Empty,
            order.OrderDate,
            order.ExpectedDeliveryDate,
            order.Status,
            order.TotalAmount,
            order.Notes,
            order.Items.Count);
    }

    private static PurchaseOrderItemDto MapPurchaseOrderItem(PurchaseOrderItem item)
    {
        return new PurchaseOrderItemDto(
            item.Id,
            item.PurchaseOrderId,
            item.PurchaseOrder?.OrderNumber ?? string.Empty,
            item.ItemName,
            item.Quantity,
            item.UnitCost,
            item.LineTotal);
    }

    private static WorkflowInstanceDto MapWorkflowInstance(WorkflowInstance workflow)
    {
        return new WorkflowInstanceDto(
            workflow.Id,
            workflow.WorkflowKey,
            workflow.WorkflowDefinitionId,
            workflow.Definition?.Name,
            workflow.Module,
            workflow.EntityType,
            workflow.EntityId,
            workflow.CurrentStepId,
            workflow.CurrentStep?.Code,
            workflow.Title,
            workflow.Status,
            workflow.RequestedBy,
            workflow.AssignedTo,
            workflow.CreatedAt,
            workflow.UpdatedAt,
            workflow.DueAt,
            workflow.CompletedAt,
            workflow.History
                .OrderByDescending(item => item.CreatedAt)
                .Select(MapWorkflowHistory)
                .ToList());
    }

    private static WorkflowHistoryDto MapWorkflowHistory(WorkflowHistory history)
    {
        return new WorkflowHistoryDto(
            history.Id,
            history.FromStatus,
            history.ToStatus,
            history.Action,
            history.Actor,
            history.Notes,
            history.CreatedAt);
    }

    private static string StudentName(Student student) => $"{student.FirstName} {student.LastName}";

    private static string ParentName(Parent parent) => $"{parent.FirstName} {parent.LastName}";

    private static void AddCommunicationRecipient(
        ICollection<CommunicationMessageRecipient> recipients,
        ISet<string> recipientKeys,
        string recipientKey,
        CommunicationMessageRecipient recipient)
    {
        if (recipientKeys.Add(recipientKey))
        {
            recipients.Add(recipient);
        }
    }

    private static string DeliveryStatus(string messageStatus)
    {
        return messageStatus.Equals("Sent", StringComparison.OrdinalIgnoreCase) ? "Sent" : "Pending";
    }

    private static DateTimeOffset? DeliveredAt(string messageStatus)
    {
        return messageStatus.Equals("Sent", StringComparison.OrdinalIgnoreCase) ? DateTimeOffset.UtcNow : null;
    }

    private static string Required(string? value, string label)
    {
        var trimmed = TrimOrNull(value);
        return trimmed ?? throw new InvalidOperationException($"{label} is required.");
    }

    private static int Positive(int value, string label)
    {
        return value > 0 ? value : throw new InvalidOperationException($"{label} must be greater than zero.");
    }

    private static decimal PositiveDecimal(decimal value, string label)
    {
        return value > 0 ? value : throw new InvalidOperationException($"{label} must be greater than zero.");
    }

    private static decimal NonNegativeDecimal(decimal value, string label)
    {
        return value >= 0 ? value : throw new InvalidOperationException($"{label} cannot be negative.");
    }

    private static string? TrimOrNull(string? value)
    {
        return string.IsNullOrWhiteSpace(value) ? null : value.Trim();
    }
}
