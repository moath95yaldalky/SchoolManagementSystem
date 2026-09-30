import axios from "@/utils/axios";

export interface DashboardMetric {
  label: string;
  value: string;
  delta: number;
  tone: "neutral" | "primary" | "secondary" | "info" | "success" | "warning" | "error";
}

export interface CourseLoad {
  courseCode: string;
  courseName: string;
  enrolled: number;
  capacity: number;
}

export interface DashboardViewModel {
  metrics: DashboardMetric[];
  courseLoads: CourseLoad[];
  alerts: string[];
}

export interface StudentDto {
  id: number;
  studentNumber: string;
  firstName: string;
  lastName: string;
  fullName: string;
  gradeLevel: string;
  status: string;
  enrollmentDate: string;
  guardianEmail?: string;
  guardianPhone?: string;
}

export interface StudentChatStudentDto {
  id: number;
  studentNumber: string;
  fullName: string;
  gradeLevel: string;
  sectionId?: number;
  sectionName?: string;
  email?: string;
  lastMessageAt?: string | null;
  lastMessagePreview?: string | null;
  isOnline: boolean;
}

export interface StudentChatContextDto {
  currentStudentId?: number;
  canChooseStudent: boolean;
  students: StudentChatStudentDto[];
}

export interface StudentChatAttachmentDto {
  id: number;
  fileName: string;
  contentType: string;
  size: number;
  downloadUrl: string;
}

export interface StudentChatMessageDto {
  id: number;
  senderStudentId: number;
  senderStudentName: string;
  recipientStudentId: number;
  recipientStudentName: string;
  body: string;
  sentAt: string;
  readAt?: string;
  attachments: StudentChatAttachmentDto[];
}

export interface StudentChatNotificationDto {
  messageId: number;
  senderStudentId: number;
  senderStudentName: string;
  recipientStudentId: number;
  preview: string;
  sentAt: string;
}

export interface SendStudentChatMessagePayload {
  senderStudentId: number;
  recipientStudentId: number;
  body: string;
}

export interface SendStudentChatMessageWithAttachmentsPayload {
  senderStudentId: number;
  recipientStudentId: number;
  body?: string;
  attachments: File[];
}

export interface MarkStudentChatReadPayload {
  studentId: number;
  peerStudentId: number;
}

export interface StudentChatUnreadCountDto {
  studentId: number;
  unreadCount: number;
}

export interface StudentChatUnreadSummaryDto {
  studentId: number;
  peerStudentId: number;
  unreadCount: number;
}

export interface MarkStudentChatReadResult {
  updated: number;
  unreadCount: number;
}

export interface AdminUserDto {
  id: string;
  email: string;
  displayName: string;
  isActive: boolean;
  roles: string[];
}

export interface AdminUserPayload {
  email: string;
  displayName: string;
  password?: string;
  roles: string[];
  isActive: boolean;
}

export interface PermissionDto {
  key: string;
  name: string;
  description: string;
}

export interface RoleDto {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  userCount: number;
  isProtected: boolean;
}

export interface RolePayload {
  name: string;
  description?: string;
  permissions: string[];
}

export interface AcademicYearDto {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface RoomDto {
  id: number;
  roomNumber: string;
  name: string;
  location?: string;
  capacity: number;
}

export interface SchoolClassDto {
  id: number;
  name: string;
  description?: string;
  academicYearId: number;
  academicYearName: string;
}

export interface SectionDto {
  id: number;
  classId: number;
  className: string;
  name: string;
  capacity: number;
  roomId: number;
  roomName: string;
  studentCount: number;
}

export interface SubjectDto {
  id: number;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
}

export interface TeacherDto {
  id: number;
  employeeNo: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email?: string;
  phone?: string;
  qualification?: string;
}

export interface ParentDto {
  id: number;
  firstName: string;
  lastName: string;
  fullName: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface FeeTypeDto {
  id: number;
  name: string;
  description?: string;
}

export interface ExamDto {
  id: number;
  name: string;
  classId: number;
  className: string;
  examDate: string;
  totalMarks: number;
}

export interface FeeDto {
  id: number;
  studentId: number;
  studentName: string;
  feeTypeId: number;
  feeTypeName: string;
  amount: number;
  dueDate: string;
  status: string;
}

export interface AttendanceDto {
  id: number;
  studentId: number;
  studentName: string;
  date: string;
  status: string;
  remarks?: string;
}

export interface MarksDto {
  id: number;
  studentId: number;
  studentName: string;
  examId: number;
  examName: string;
  obtainedMarks: number;
  grade?: string;
}

export interface PaymentDto {
  id: number;
  feeId: number;
  amount: number;
  paymentDate: string;
  mode: string;
  transactionId?: string;
  receiptNo?: string;
}

export interface AdmissionApplicationDto {
  id: number;
  applicationNo: string;
  applicantName: string;
  guardianName?: string;
  email?: string;
  phone?: string;
  appliedClassId: number;
  appliedClassName: string;
  applicationDate: string;
  status: string;
  notes?: string;
}

export interface TransportRouteDto {
  id: number;
  routeCode: string;
  name: string;
  vehicleNo?: string;
  driverName?: string;
  driverPhone?: string;
  capacity: number;
  status: string;
  assignedStudents: number;
}

export interface TransportDriverDto {
  id: number;
  fullName: string;
  phone?: string;
  licenseNo?: string;
  licenseExpiry?: string;
  status: string;
}

export interface TransportVehicleDto {
  id: number;
  vehicleNo: string;
  plateNo?: string;
  model?: string;
  capacity: number;
  status: string;
}

export interface StudentTransportAssignmentDto {
  id: number;
  studentId: number;
  studentName: string;
  transportRouteId: number;
  routeName: string;
  pickupPoint: string;
  dropoffPoint?: string;
  feeAmount: number;
  startDate: string;
  status: string;
}

export interface CommunicationMessageDto {
  id: number;
  createdByUserId?: number;
  createdByUserName?: string;
  classId?: number;
  className?: string;
  sectionId?: number;
  sectionName?: string;
  transportRouteId?: number;
  transportRouteName?: string;
  channel: string;
  audience: string;
  subject: string;
  body: string;
  recipientCount: number;
  status: string;
  scheduledAt: string;
  sentAt?: string;
  recipients: CommunicationMessageRecipientDto[];
}

export interface CommunicationMessageRecipientDto {
  id: number;
  studentId?: number;
  studentName?: string;
  parentId?: number;
  parentName?: string;
  teacherId?: number;
  teacherName?: string;
  userId?: number;
  userName?: string;
  recipientName?: string;
  recipientEmail?: string;
  recipientPhone?: string;
  deliveryStatus: string;
  deliveredAt?: string;
}

export interface LibraryBookDto {
  id: number;
  isbn: string;
  title: string;
  author?: string;
  category?: string;
  copiesTotal: number;
  copiesAvailable: number;
  status: string;
}

export interface LibraryLoanDto {
  id: number;
  bookId: number;
  bookTitle: string;
  studentId: number;
  studentName: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: string;
}

export interface NoticeEventDto {
  id: number;
  createdByUserId?: number;
  createdByUserName?: string;
  classId?: number;
  className?: string;
  sectionId?: number;
  sectionName?: string;
  title: string;
  category: string;
  audience: string;
  startDate: string;
  endDate: string;
  status: string;
  description?: string;
}

export interface AssignmentDto {
  id: number;
  assignmentNo: string;
  title: string;
  description?: string;
  classId: number;
  className: string;
  sectionId?: number;
  sectionName?: string;
  subjectId: number;
  subjectName: string;
  teacherId?: number;
  teacherName?: string;
  assignedDate: string;
  dueDate: string;
  totalMarks: number;
  status: string;
  submissionCount: number;
}

export interface AssignmentSubmissionDto {
  id: number;
  assignmentId: number;
  assignmentTitle: string;
  studentId: number;
  studentName: string;
  submittedAt?: string;
  status: string;
  obtainedMarks?: number;
  feedback?: string;
}

export interface AssetDto {
  id: number;
  assetCode: string;
  name: string;
  category: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  location: string;
  assignedTo?: string;
  status: string;
  condition: string;
  purchaseDate: string;
  purchaseCost: number;
  currentValue: number;
  warrantyExpiry?: string;
  nextMaintenanceDate?: string;
  supplier?: string;
  notes?: string;
}

export interface AssetCategoryDto {
  id: number;
  name: string;
  description?: string;
  depreciationRate: number;
  maintenanceCycle: number;
}

export interface AssetLocationDto {
  id: number;
  name: string;
  locationType: string;
  building?: string;
  floor?: string;
  roomNumber?: string;
  responsiblePersonId?: number;
  responsiblePersonName?: string;
  responsiblePerson?: string;
}

export interface AssetAssignmentDto {
  id: number;
  assetId: number;
  assetCode: string;
  assetName: string;
  assignedToType: string;
  assignedToId?: number;
  assignedTo: string;
  locationId?: number;
  locationName?: string;
  assignedBy?: string;
  assignedAt: string;
  expectedReturnAt?: string;
  returnedAt?: string;
  returnCondition?: string;
}

export interface AssetMaintenanceDto {
  id: number;
  assetId: number;
  assetCode: string;
  assetName: string;
  issueTitle: string;
  issueDescription?: string;
  priority: string;
  status: string;
  reportedAt: string;
  startedAt?: string;
  completedAt?: string;
  actualCost?: number;
}

export interface AssetDocumentDto {
  id: number;
  assetId: number;
  assetCode: string;
  assetName: string;
  documentType: string;
  fileName: string;
  fileUrl?: string;
  uploadedBy?: string;
  uploadedAt: string;
}

export interface ProcurementVendorDto {
  id: number;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  status: string;
}

export interface ProcurementRequestDto {
  id: number;
  requestNumber: string;
  title: string;
  description?: string;
  requestedBy: string;
  requestedDate: string;
  requiredByDate?: string;
  priority: string;
  status: string;
  estimatedCost: number;
  vendorId?: number;
  vendorName?: string;
  assetCategoryId?: number;
  assetCategoryName?: string;
  assetId?: number;
  assetName?: string;
  approvedBy?: string;
  approvedDate?: string;
}

export interface PurchaseOrderDto {
  id: number;
  orderNumber: string;
  procurementRequestId: number;
  procurementRequestTitle: string;
  vendorId: number;
  vendorName: string;
  orderDate: string;
  expectedDeliveryDate?: string;
  status: string;
  totalAmount: number;
  notes?: string;
  itemCount: number;
}

export interface PurchaseOrderItemDto {
  id: number;
  purchaseOrderId: number;
  purchaseOrderNumber: string;
  itemName: string;
  quantity: number;
  unitCost: number;
  lineTotal: number;
}

export interface EducationActivityDto {
  id: number;
  module: string;
  action: string;
  entityType: string;
  entityId?: number;
  title: string;
  details?: string;
  createdAt: string;
}

export interface WorkflowHistoryDto {
  id: number;
  fromStatus?: string;
  toStatus: string;
  action: string;
  actor?: string;
  notes?: string;
  createdAt: string;
}

export interface WorkflowInstanceDto {
  id: number;
  workflowKey: string;
  workflowDefinitionId?: number;
  workflowDefinitionName?: string;
  module: string;
  entityType: string;
  entityId?: number;
  currentStepId?: number;
  currentStepCode?: string;
  title: string;
  status: string;
  requestedBy?: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  dueAt?: string;
  completedAt?: string;
  history: WorkflowHistoryDto[];
}

export interface EducationReferenceDataDto {
  academicYears: AcademicYearDto[];
  rooms: RoomDto[];
  classes: SchoolClassDto[];
  sections: SectionDto[];
  subjects: SubjectDto[];
  teachers: TeacherDto[];
  parents: ParentDto[];
  feeTypes: FeeTypeDto[];
  exams: ExamDto[];
  fees: FeeDto[];
  admissionApplications: AdmissionApplicationDto[];
  attendances: AttendanceDto[];
  marks: MarksDto[];
  payments: PaymentDto[];
  transportRoutes: TransportRouteDto[];
  transportAssignments: StudentTransportAssignmentDto[];
  transportDrivers: TransportDriverDto[];
  transportVehicles: TransportVehicleDto[];
  communicationMessages: CommunicationMessageDto[];
  libraryBooks: LibraryBookDto[];
  libraryLoans: LibraryLoanDto[];
  noticeEvents: NoticeEventDto[];
  assignments: AssignmentDto[];
  assignmentSubmissions: AssignmentSubmissionDto[];
  assets: AssetDto[];
  assetCategories: AssetCategoryDto[];
  assetLocations: AssetLocationDto[];
  assetAssignments: AssetAssignmentDto[];
  assetMaintenanceRecords: AssetMaintenanceDto[];
  assetDocuments: AssetDocumentDto[];
  procurementVendors: ProcurementVendorDto[];
  procurementRequests: ProcurementRequestDto[];
  purchaseOrders: PurchaseOrderDto[];
  purchaseOrderItems: PurchaseOrderItemDto[];
  workflows: WorkflowInstanceDto[];
  activities: EducationActivityDto[];
}

export interface CreateAcademicYearPayload {
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface CreateRoomPayload {
  roomNumber: string;
  name: string;
  location?: string;
  capacity: number;
}

export interface CreateClassPayload {
  name: string;
  description?: string;
  academicYearId: number;
}

export interface CreateSectionPayload {
  classId: number;
  name: string;
  capacity: number;
  roomId: number;
}

export interface CreateSubjectPayload {
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
}

export interface CreateTeacherPayload {
  employeeNo: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  qualification?: string;
}

export interface CreateParentPayload {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface CreateStudentPayload {
  admissionNo: string;
  sectionId: number;
  firstName: string;
  lastName: string;
  dob?: string;
  gender?: string;
  email?: string;
  phone?: string;
  guardianEmail?: string;
  guardianPhone?: string;
}

export interface CreateFeeTypePayload {
  name: string;
  description?: string;
}

export interface AssignClassSubjectPayload {
  classId: number;
  subjectId: number;
  academicYearId: number;
}

export interface AssignTeacherSubjectPayload {
  teacherId: number;
  subjectId: number;
  academicYearId: number;
}

export interface LinkStudentParentPayload {
  studentId: number;
  parentId: number;
  relationship: string;
}

export interface RecordAttendancePayload {
  studentId: number;
  date: string;
  status: string;
  remarks?: string;
}

export interface CreateExamPayload {
  name: string;
  classId: number;
  examDate: string;
  totalMarks: number;
}

export interface RecordMarksPayload {
  studentId: number;
  examId: number;
  obtainedMarks: number;
  grade?: string;
}

export interface CreateFeePayload {
  studentId: number;
  feeTypeId: number;
  amount: number;
  dueDate: string;
  status: string;
}

export interface RecordPaymentPayload {
  feeId: number;
  amount: number;
  paymentDate: string;
  mode: string;
  transactionId?: string;
  receiptNo?: string;
}

export interface SettleFeePayload {
  paymentDate: string;
  mode: string;
  transactionId?: string;
  receiptNo?: string;
}

export interface CreateAdmissionApplicationPayload {
  applicationNo: string;
  applicantName: string;
  guardianName?: string;
  email?: string;
  phone?: string;
  appliedClassId: number;
  applicationDate: string;
  status: string;
  notes?: string;
}

export interface UpdateAdmissionStatusPayload {
  status: string;
  notes?: string;
}

export interface CreateTransportRoutePayload {
  routeCode: string;
  name: string;
  vehicleId?: number;
  vehicleNo?: string;
  driverId?: number;
  driverName?: string;
  driverPhone?: string;
  capacity: number;
  status: string;
}

export interface CreateTransportDriverPayload {
  fullName: string;
  phone?: string;
  licenseNo?: string;
  licenseExpiry?: string;
  status: string;
}

export interface CreateTransportVehiclePayload {
  vehicleNo: string;
  plateNo?: string;
  model?: string;
  capacity: number;
  status: string;
}

export interface AssignStudentTransportPayload {
  studentId: number;
  transportRouteId: number;
  pickupPoint: string;
  dropoffPoint?: string;
  feeAmount: number;
  startDate: string;
  status: string;
}

export interface CreateCommunicationMessagePayload {
  channel: string;
  audience: string;
  subject: string;
  body: string;
  recipientCount: number;
  status: string;
  scheduledAt: string;
  createdByUserId?: number;
  classId?: number;
  sectionId?: number;
  transportRouteId?: number;
}

export interface CreateLibraryBookPayload {
  isbn: string;
  title: string;
  author?: string;
  category?: string;
  copiesTotal: number;
  copiesAvailable: number;
  status: string;
}

export interface RecordLibraryLoanPayload {
  bookId: number;
  studentId: number;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: string;
}

export interface ReturnLibraryLoanPayload {
  returnDate: string;
}

export interface CreateNoticeEventPayload {
  createdByUserId?: number;
  classId?: number;
  sectionId?: number;
  title: string;
  category: string;
  audience: string;
  startDate: string;
  endDate: string;
  status: string;
  description?: string;
}

export interface CreateAssignmentPayload {
  assignmentNo: string;
  title: string;
  description?: string;
  classId: number;
  sectionId?: number;
  subjectId: number;
  teacherId?: number;
  assignedDate: string;
  dueDate: string;
  totalMarks: number;
  status: string;
}

export interface CreateAssignmentSubmissionPayload {
  assignmentId: number;
  studentId: number;
  submittedAt?: string;
  status: string;
  obtainedMarks?: number;
  feedback?: string;
}

export interface CreateAssetPayload {
  assetCode: string;
  name: string;
  category: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  location: string;
  assignedTo?: string;
  status: string;
  condition: string;
  purchaseDate: string;
  purchaseCost: number;
  currentValue: number;
  warrantyExpiry?: string;
  nextMaintenanceDate?: string;
  supplier?: string;
  notes?: string;
}

export interface CreateAssetCategoryPayload {
  name: string;
  description?: string;
  depreciationRate: number;
  maintenanceCycle: number;
}

export interface CreateAssetLocationPayload {
  name: string;
  locationType: string;
  building?: string;
  floor?: string;
  roomNumber?: string;
  responsiblePersonId?: number;
  responsiblePerson?: string;
}

export interface CreateAssetAssignmentPayload {
  assetId: number;
  assignedToType: string;
  assignedToId?: number;
  assignedTo: string;
  locationId?: number;
  assignedBy?: string;
  assignedAt?: string;
  expectedReturnAt?: string;
  returnCondition?: string;
}

export interface CreateAssetMaintenancePayload {
  assetId: number;
  issueTitle: string;
  issueDescription?: string;
  priority: string;
  status: string;
  reportedAt?: string;
  startedAt?: string;
  completedAt?: string;
  actualCost?: number;
}

export interface CreateAssetDocumentPayload {
  assetId: number;
  documentType: string;
  fileName: string;
  fileUrl?: string;
  uploadedBy?: string;
  uploadedAt?: string;
}

export interface CreateProcurementVendorPayload {
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  status: string;
}

export interface CreateProcurementRequestPayload {
  requestNumber: string;
  title: string;
  description?: string;
  requestedBy: string;
  requestedDate: string;
  requiredByDate?: string;
  priority: string;
  status: string;
  estimatedCost: number;
  vendorId?: number;
  assetCategoryId?: number;
  assetId?: number;
  approvedBy?: string;
  approvedDate?: string;
}

export interface CreatePurchaseOrderPayload {
  orderNumber: string;
  procurementRequestId: number;
  vendorId: number;
  orderDate: string;
  expectedDeliveryDate?: string;
  status: string;
  totalAmount: number;
  notes?: string;
}

export interface CreatePurchaseOrderItemPayload {
  purchaseOrderId: number;
  itemName: string;
  quantity: number;
  unitCost: number;
}

export interface UpdateNoticeStatusPayload {
  status: string;
}

export interface CreateWorkflowPayload {
  workflowDefinitionKey?: string;
  workflowKey?: string;
  module: string;
  entityType: string;
  entityId?: number;
  title: string;
  status?: string;
  requestedBy?: string;
  assignedTo?: string;
  dueAt?: string;
  notes?: string;
}

export interface TransitionWorkflowPayload {
  action: string;
  status?: string;
  actor?: string;
  assignedTo?: string;
  notes?: string;
  dueAt?: string;
}

export async function getDashboard() {
  const response = await axios.get<DashboardViewModel>("/api/dashboard");
  return response.data;
}

export async function getEducationReferenceData() {
  const response = await axios.get<EducationReferenceDataDto>("/api/education/reference-data");
  return response.data;
}

export async function getWorkflows() {
  const response = await axios.get<WorkflowInstanceDto[]>("/api/education/workflows");
  return response.data;
}

export async function createWorkflow(payload: CreateWorkflowPayload) {
  const response = await axios.post<WorkflowInstanceDto>("/api/education/workflows", payload);
  return response.data;
}

export async function transitionWorkflow(id: number, payload: TransitionWorkflowPayload) {
  const response = await axios.patch<WorkflowInstanceDto>(`/api/education/workflows/${id}/transition`, payload);
  return response.data;
}

export async function createAcademicYear(payload: CreateAcademicYearPayload) {
  const response = await axios.post<AcademicYearDto>("/api/education/academic-years", payload);
  return response.data;
}

export async function createRoom(payload: CreateRoomPayload) {
  const response = await axios.post<RoomDto>("/api/education/rooms", payload);
  return response.data;
}

export async function createSchoolClass(payload: CreateClassPayload) {
  const response = await axios.post<SchoolClassDto>("/api/education/classes", payload);
  return response.data;
}

export async function createSection(payload: CreateSectionPayload) {
  const response = await axios.post<SectionDto>("/api/education/sections", payload);
  return response.data;
}

export async function createSubject(payload: CreateSubjectPayload) {
  const response = await axios.post<SubjectDto>("/api/education/subjects", payload);
  return response.data;
}

export async function createTeacher(payload: CreateTeacherPayload) {
  const response = await axios.post<TeacherDto>("/api/education/teachers", payload);
  return response.data;
}

export async function createParent(payload: CreateParentPayload) {
  const response = await axios.post<ParentDto>("/api/education/parents", payload);
  return response.data;
}

export async function createStudent(payload: CreateStudentPayload) {
  const response = await axios.post<StudentDto>("/api/students", payload);
  return response.data;
}

export async function createFeeType(payload: CreateFeeTypePayload) {
  const response = await axios.post<FeeTypeDto>("/api/education/fee-types", payload);
  return response.data;
}

export async function assignClassSubject(payload: AssignClassSubjectPayload) {
  await axios.post("/api/education/class-subjects", payload);
}

export async function assignTeacherSubject(payload: AssignTeacherSubjectPayload) {
  await axios.post("/api/education/teacher-subjects", payload);
}

export async function linkStudentParent(payload: LinkStudentParentPayload) {
  await axios.post("/api/education/student-parents", payload);
}

export async function recordAttendance(payload: RecordAttendancePayload) {
  await axios.post("/api/education/attendance", payload);
}

export async function createExam(payload: CreateExamPayload) {
  await axios.post("/api/education/exams", payload);
}

export async function recordMarks(payload: RecordMarksPayload) {
  await axios.post("/api/education/marks", payload);
}

export async function createFee(payload: CreateFeePayload) {
  await axios.post("/api/education/fees", payload);
}

export async function recordPayment(payload: RecordPaymentPayload) {
  await axios.post("/api/education/payments", payload);
}

export async function settleFee(id: number, payload: SettleFeePayload) {
  const response = await axios.post<PaymentDto>(`/api/education/fees/${id}/settle`, payload);
  return response.data;
}

export async function createAdmissionApplication(payload: CreateAdmissionApplicationPayload) {
  const response = await axios.post<AdmissionApplicationDto>("/api/education/admission-applications", payload);
  return response.data;
}

export async function updateAdmissionApplicationStatus(id: number, payload: UpdateAdmissionStatusPayload) {
  const response = await axios.patch<AdmissionApplicationDto>(`/api/education/admission-applications/${id}/status`, payload);
  return response.data;
}

export async function createTransportRoute(payload: CreateTransportRoutePayload) {
  const response = await axios.post<TransportRouteDto>("/api/education/transport-routes", payload);
  return response.data;
}

export async function createTransportDriver(payload: CreateTransportDriverPayload) {
  const response = await axios.post<TransportDriverDto>("/api/education/transport-drivers", payload);
  return response.data;
}

export async function createTransportVehicle(payload: CreateTransportVehiclePayload) {
  const response = await axios.post<TransportVehicleDto>("/api/education/transport-vehicles", payload);
  return response.data;
}

export async function assignStudentTransport(payload: AssignStudentTransportPayload) {
  await axios.post("/api/education/student-transport", payload);
}

export async function createCommunicationMessage(payload: CreateCommunicationMessagePayload) {
  const response = await axios.post<CommunicationMessageDto>("/api/education/communication-messages", payload);
  return response.data;
}

export async function sendCommunicationMessage(id: number) {
  const response = await axios.post<CommunicationMessageDto>(`/api/education/communication-messages/${id}/send`);
  return response.data;
}

export async function createLibraryBook(payload: CreateLibraryBookPayload) {
  const response = await axios.post<LibraryBookDto>("/api/education/library-books", payload);
  return response.data;
}

export async function recordLibraryLoan(payload: RecordLibraryLoanPayload) {
  await axios.post("/api/education/library-loans", payload);
}

export async function returnLibraryLoan(id: number, payload: ReturnLibraryLoanPayload) {
  const response = await axios.post<LibraryLoanDto>(`/api/education/library-loans/${id}/return`, payload);
  return response.data;
}

export async function createNoticeEvent(payload: CreateNoticeEventPayload) {
  const response = await axios.post<NoticeEventDto>("/api/education/notice-events", payload);
  return response.data;
}

export async function createAssignment(payload: CreateAssignmentPayload) {
  const response = await axios.post<AssignmentDto>("/api/education/assignments", payload);
  return response.data;
}

export async function createAssignmentSubmission(payload: CreateAssignmentSubmissionPayload) {
  const response = await axios.post<AssignmentSubmissionDto>("/api/education/assignment-submissions", payload);
  return response.data;
}

export async function createAsset(payload: CreateAssetPayload) {
  const response = await axios.post<AssetDto>("/api/education/assets", payload);
  return response.data;
}

export async function createAssetCategory(payload: CreateAssetCategoryPayload) {
  const response = await axios.post<AssetCategoryDto>("/api/education/asset-categories", payload);
  return response.data;
}

export async function createAssetLocation(payload: CreateAssetLocationPayload) {
  const response = await axios.post<AssetLocationDto>("/api/education/asset-locations", payload);
  return response.data;
}

export async function createAssetAssignment(payload: CreateAssetAssignmentPayload) {
  const response = await axios.post<AssetAssignmentDto>("/api/education/asset-assignments", payload);
  return response.data;
}

export async function createAssetMaintenance(payload: CreateAssetMaintenancePayload) {
  const response = await axios.post<AssetMaintenanceDto>("/api/education/asset-maintenance", payload);
  return response.data;
}

export async function createAssetDocument(payload: CreateAssetDocumentPayload) {
  const response = await axios.post<AssetDocumentDto>("/api/education/asset-documents", payload);
  return response.data;
}

export async function createProcurementVendor(payload: CreateProcurementVendorPayload) {
  const response = await axios.post<ProcurementVendorDto>("/api/education/procurement-vendors", payload);
  return response.data;
}

export async function createProcurementRequest(payload: CreateProcurementRequestPayload) {
  const response = await axios.post<ProcurementRequestDto>("/api/education/procurement-requests", payload);
  return response.data;
}

export async function createPurchaseOrder(payload: CreatePurchaseOrderPayload) {
  const response = await axios.post<PurchaseOrderDto>("/api/education/purchase-orders", payload);
  return response.data;
}

export async function createPurchaseOrderItem(payload: CreatePurchaseOrderItemPayload) {
  const response = await axios.post<PurchaseOrderItemDto>("/api/education/purchase-order-items", payload);
  return response.data;
}

export async function updateNoticeEventStatus(id: number, payload: UpdateNoticeStatusPayload) {
  const response = await axios.patch<NoticeEventDto>(`/api/education/notice-events/${id}/status`, payload);
  return response.data;
}

export async function searchStudents(search?: string) {
  const response = await axios.get<StudentDto[]>("/api/students", {
    params: { search },
  });
  return response.data;
}

export async function getStudentChatStudents() {
  const response = await axios.get<StudentChatStudentDto[]>("/api/student-chat/students");
  return response.data;
}

export async function getStudentChatConversationPeers(studentId: number) {
  const response = await axios.get<StudentChatStudentDto[]>(`/api/student-chat/students/${studentId}/peers`);
  return response.data;
}

export async function getStudentChatContext() {
  const response = await axios.get<StudentChatContextDto>("/api/student-chat/context");
  return response.data;
}

export async function getStudentChatConversation(studentId: number, peerStudentId: number, take = 100) {
  const response = await axios.get<StudentChatMessageDto[]>(
    `/api/student-chat/conversations/${studentId}/${peerStudentId}`,
    { params: { take } },
  );
  return response.data;
}

export async function sendStudentChatMessage(payload: SendStudentChatMessagePayload) {
  const response = await axios.post<StudentChatMessageDto>("/api/student-chat/messages", payload);
  return response.data;
}

export async function sendStudentChatMessageWithAttachments(payload: SendStudentChatMessageWithAttachmentsPayload) {
  const formData = new FormData();
  formData.append("senderStudentId", String(payload.senderStudentId));
  formData.append("recipientStudentId", String(payload.recipientStudentId));
  formData.append("body", payload.body ?? "");
  payload.attachments.forEach((file) => formData.append("attachments", file));

  const response = await axios.post<StudentChatMessageDto>("/api/student-chat/messages/with-attachments", formData);
  return response.data;
}

export async function getStudentChatAttachmentBlob(attachmentId: number) {
  const response = await axios.get<Blob>(`/api/student-chat/attachments/${attachmentId}`, {
    responseType: "blob",
  });
  return response.data;
}

export async function markStudentChatConversationRead(payload: MarkStudentChatReadPayload) {
  const response = await axios.post<MarkStudentChatReadResult>("/api/student-chat/conversations/read", payload);
  return response.data;
}

export async function getStudentChatUnreadCount(studentId: number) {
  const response = await axios.get<StudentChatUnreadCountDto>(`/api/student-chat/unread-count/${studentId}`);
  return response.data;
}

export async function getStudentChatUnreadSummary(studentId: number) {
  const response = await axios.get<StudentChatUnreadSummaryDto[]>(`/api/student-chat/unread-summary/${studentId}`);
  return response.data;
}

export async function getAdminUsers() {
  const response = await axios.get<AdminUserDto[]>("/api/user-admin/users");
  return response.data;
}

export async function createAdminUser(payload: Required<AdminUserPayload>) {
  const response = await axios.post<AdminUserDto>("/api/user-admin/users", payload);
  return response.data;
}

export async function updateAdminUser(id: string, payload: AdminUserPayload) {
  const response = await axios.put<AdminUserDto>(`/api/user-admin/users/${id}`, payload);
  return response.data;
}

export async function deleteAdminUser(id: string) {
  await axios.delete(`/api/user-admin/users/${id}`);
}

export async function getAdminRoles() {
  const response = await axios.get<RoleDto[]>("/api/user-admin/roles");
  return response.data;
}

export async function createAdminRole(payload: RolePayload) {
  const response = await axios.post<RoleDto>("/api/user-admin/roles", payload);
  return response.data;
}

export async function updateAdminRole(id: string, payload: RolePayload) {
  const response = await axios.put<RoleDto>(`/api/user-admin/roles/${id}`, payload);
  return response.data;
}

export async function deleteAdminRole(id: string) {
  await axios.delete(`/api/user-admin/roles/${id}`);
}

export async function getPermissionCatalog() {
  const response = await axios.get<PermissionDto[]>("/api/user-admin/permissions");
  return response.data;
}

export function getApiErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof error.response === "object" &&
    error.response !== null &&
    "data" in error.response &&
    typeof error.response.data === "object" &&
    error.response.data !== null &&
    "message" in error.response.data &&
    typeof error.response.data.message === "string"
  ) {
    return error.response.data.message;
  }

  return error instanceof Error ? error.message : "Request failed";
}
