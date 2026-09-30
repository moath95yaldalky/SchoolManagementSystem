import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import {
  AcademicCapIcon,
  ArrowDownTrayIcon,
  ArrowPathIcon,
  BanknotesIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ClipboardDocumentListIcon,
  CubeIcon,
  ExclamationTriangleIcon,
  FunnelIcon,
  MegaphoneIcon,
  PlusIcon,
  PrinterIcon,
  QrCodeIcon,
  TruckIcon,
  UsersIcon,
  WrenchScrewdriverIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import type { ApexOptions } from "apexcharts";
import { ChangeEvent, Fragment, FormEvent, MouseEvent, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Chart from "react-apexcharts";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";

import { Page } from "@/components/shared/Page";
import { Badge, Button, Card, Input, Select } from "@/components/ui";
import { useAuthContext } from "@/app/contexts/auth/context";
import { PERMISSIONS, hasPermission } from "@/app/security/permissions";
import {
  AcademicYearDto,
  AdmissionApplicationDto,
  AssetAssignmentDto,
  AssetDocumentDto,
  AssetDto,
  AssetMaintenanceDto,
  assignClassSubject,
  assignStudentTransport,
  assignTeacherSubject,
  createAcademicYear,
  createAdmissionApplication,
  createAssignment,
  createAssignmentSubmission,
  createAsset,
  createAssetAssignment,
  createAssetCategory,
  createAssetDocument,
  createAssetLocation,
  createAssetMaintenance,
  CreateAssetPayload,
  createCommunicationMessage,
  createExam,
  createFee,
  createFeeType,
  createLibraryBook,
  createNoticeEvent,
  createParent,
  createProcurementRequest,
  createProcurementVendor,
  createPurchaseOrder,
  createPurchaseOrderItem,
  createRoom,
  createSchoolClass,
  createSection,
  createStudent,
  createSubject,
  createTeacher,
  createTransportDriver,
  createTransportRoute,
  createTransportVehicle,
  CommunicationMessageDto,
  EducationReferenceDataDto,
  FeeDto,
  getApiErrorMessage,
  getEducationReferenceData,
  LibraryLoanDto,
  linkStudentParent,
  NoticeEventDto,
  recordAttendance,
  recordLibraryLoan,
  recordMarks,
  recordPayment,
  returnLibraryLoan,
  searchStudents,
  sendCommunicationMessage,
  settleFee,
  StudentDto,
  updateAdmissionApplicationStatus,
  updateNoticeEventStatus,
} from "@/app/services/schoolApi";

type TabKey =
  | "structure"
  | "people"
  | "learning"
  | "finance"
  | "admissions"
  | "students"
  | "academic"
  | "attendance"
  | "examination"
  | "assignments"
  | "fee"
  | "staff"
  | "assets"
  | "procurement"
  | "library"
  | "transport"
  | "communication"
  | "notices"
  | "reports";

type DialogKind =
  | "academicYear"
  | "room"
  | "class"
  | "section"
  | "subject"
  | "teacher"
  | "parent"
  | "student"
  | "classSubject"
  | "teacherSubject"
  | "studentParent"
  | "attendance"
  | "exam"
  | "marks"
  | "feeType"
  | "fee"
  | "payment"
  | "admissionApplication"
  | "transportRoute"
  | "transportDriver"
  | "transportVehicle"
  | "studentTransport"
  | "communicationMessage"
  | "libraryBook"
  | "libraryLoan"
  | "asset"
  | "assetCategory"
  | "assetLocation"
  | "assetAssignment"
  | "assetMaintenance"
  | "assetDocument"
  | "assignment"
  | "assignmentSubmission"
  | "procurementVendor"
  | "procurementRequest"
  | "purchaseOrder"
  | "purchaseOrderItem"
  | "noticeEvent";

type FormState = Record<string, string>;

type WorkflowRunner = (action: () => Promise<unknown>) => Promise<void>;

const sectionKeys = [
  "structure",
  "people",
  "learning",
  "finance",
  "admissions",
  "students",
  "academic",
  "attendance",
  "examination",
  "assignments",
  "fee",
  "staff",
  "assets",
  "procurement",
  "library",
  "transport",
  "communication",
  "notices",
  "reports",
] as const;

const dialogWritePermissions: Record<DialogKind, string> = {
  academicYear: PERMISSIONS.academicWrite,
  room: PERMISSIONS.academicWrite,
  class: PERMISSIONS.academicWrite,
  section: PERMISSIONS.academicWrite,
  subject: PERMISSIONS.academicWrite,
  teacher: PERMISSIONS.staffWrite,
  parent: PERMISSIONS.studentsWrite,
  student: PERMISSIONS.studentsWrite,
  classSubject: PERMISSIONS.academicWrite,
  teacherSubject: PERMISSIONS.staffWrite,
  studentParent: PERMISSIONS.studentsWrite,
  attendance: PERMISSIONS.attendanceWrite,
  exam: PERMISSIONS.examinationsWrite,
  marks: PERMISSIONS.examinationsWrite,
  assignment: PERMISSIONS.assignmentsWrite,
  assignmentSubmission: PERMISSIONS.assignmentsWrite,
  feeType: PERMISSIONS.feesWrite,
  fee: PERMISSIONS.feesWrite,
  payment: PERMISSIONS.feesWrite,
  admissionApplication: PERMISSIONS.admissionsWrite,
  transportRoute: PERMISSIONS.transportWrite,
  transportDriver: PERMISSIONS.transportWrite,
  transportVehicle: PERMISSIONS.transportWrite,
  studentTransport: PERMISSIONS.transportWrite,
  communicationMessage: PERMISSIONS.communicationsWrite,
  libraryBook: PERMISSIONS.libraryWrite,
  libraryLoan: PERMISSIONS.libraryWrite,
  asset: PERMISSIONS.assetsWrite,
  assetCategory: PERMISSIONS.assetsWrite,
  assetLocation: PERMISSIONS.assetsWrite,
  assetAssignment: PERMISSIONS.assetsWrite,
  assetMaintenance: PERMISSIONS.assetsWrite,
  assetDocument: PERMISSIONS.assetsWrite,
  procurementVendor: PERMISSIONS.procurementWrite,
  procurementRequest: PERMISSIONS.procurementWrite,
  purchaseOrder: PERMISSIONS.procurementWrite,
  purchaseOrderItem: PERMISSIONS.procurementWrite,
  noticeEvent: PERMISSIONS.noticesWrite,
};

const tabTitleConfig: Record<TabKey, { key: string; defaultValue: string }> = {
  structure: { key: "nav.dashboards.educationStructure", defaultValue: "Structure" },
  people: { key: "nav.dashboards.educationPeople", defaultValue: "People" },
  learning: { key: "nav.dashboards.educationLearning", defaultValue: "Learning" },
  finance: { key: "nav.dashboards.educationFinance", defaultValue: "Finance" },
  admissions: { key: "nav.dashboards.admissionManagement", defaultValue: "Admission Management" },
  students: { key: "nav.dashboards.studentManagement", defaultValue: "Student Management" },
  academic: { key: "nav.dashboards.academicManagement", defaultValue: "Academic Management" },
  attendance: { key: "nav.dashboards.attendanceManagement", defaultValue: "Attendance Management" },
  examination: { key: "nav.dashboards.examinationManagement", defaultValue: "Examination Management" },
  assignments: { key: "nav.dashboards.assignmentManagement", defaultValue: "Assignment Management" },
  fee: { key: "nav.dashboards.feeManagement", defaultValue: "Fee Management" },
  staff: { key: "nav.dashboards.staffManagement", defaultValue: "Staff Management" },
  assets: { key: "nav.dashboards.assetManagement", defaultValue: "Asset Management" },
  procurement: { key: "nav.dashboards.procurementManagement", defaultValue: "Procurement Management" },
  library: { key: "nav.dashboards.libraryManagement", defaultValue: "Library Management" },
  transport: { key: "nav.dashboards.transportManagement", defaultValue: "Transport Management" },
  communication: { key: "nav.dashboards.communicationManagement", defaultValue: "Communication" },
  notices: { key: "nav.dashboards.noticeEventManagement", defaultValue: "Notice & Event Management" },
  reports: { key: "nav.dashboards.reportAnalytics", defaultValue: "Report & Analytics" },
};

const emptyReferenceData: EducationReferenceDataDto = {
  academicYears: [],
  rooms: [],
  classes: [],
  sections: [],
  subjects: [],
  teachers: [],
  parents: [],
  feeTypes: [],
  exams: [],
  fees: [],
  admissionApplications: [],
  attendances: [],
  marks: [],
  payments: [],
  transportRoutes: [],
  transportAssignments: [],
  transportDrivers: [],
  transportVehicles: [],
  communicationMessages: [],
  libraryBooks: [],
  libraryLoans: [],
  noticeEvents: [],
  assignments: [],
  assignmentSubmissions: [],
  assets: [],
  assetCategories: [],
  assetLocations: [],
  assetAssignments: [],
  assetMaintenanceRecords: [],
  assetDocuments: [],
  procurementVendors: [],
  procurementRequests: [],
  purchaseOrders: [],
  purchaseOrderItems: [],
  workflows: [],
  activities: [],
};

const today = () => new Date().toISOString().slice(0, 10);

const optional = (value?: string) => value?.trim() || undefined;

const numberValue = (value?: string) => Number(value || 0);

const optionalNumberValue = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? Number(trimmed) : undefined;
};

const optionalDateTimeValue = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? new Date(trimmed).toISOString() : undefined;
};

function optionData(items: { id: number; name: string }[]) {
  return items.map((item) => ({ value: item.id, label: item.name }));
}

function firstId(items: { id: number }[]) {
  return items[0]?.id?.toString() ?? "";
}

function hasRows(items: unknown[]) {
  return items.length > 0;
}

function isTabKey(value: string | undefined): value is TabKey {
  return sectionKeys.includes(value as TabKey);
}

export default function EducationPage() {
  const { t } = useTranslation();
  const { section } = useParams();
  const [referenceData, setReferenceData] = useState<EducationReferenceDataDto>(emptyReferenceData);
  const [students, setStudents] = useState<StudentDto[]>([]);
  const [dialogKind, setDialogKind] = useState<DialogKind | null>(null);
  const [form, setForm] = useState<FormState>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [reference, studentRows] = await Promise.all([
        getEducationReferenceData(),
        searchStudents(),
      ]);
      setReferenceData(reference);
      setStudents(studentRows);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const academicYearOptions = useMemo(
    () => referenceData.academicYears.map((item) => ({ value: item.id, label: item.name })),
    [referenceData.academicYears],
  );

  const classOptions = useMemo(
    () => referenceData.classes.map((item) => ({ value: item.id, label: item.name })),
    [referenceData.classes],
  );

  const sectionOptions = useMemo(
    () =>
      referenceData.sections.map((item) => ({
        value: item.id,
        label: `${item.className} / ${item.name}`,
      })),
    [referenceData.sections],
  );

  const studentOptions = useMemo(
    () => students.map((item) => ({ value: item.id, label: item.fullName })),
    [students],
  );

  const subjectOptions = useMemo(
    () => referenceData.subjects.map((item) => ({ value: item.id, label: `${item.code} - ${item.name}` })),
    [referenceData.subjects],
  );

  const teacherOptions = useMemo(
    () => referenceData.teachers.map((item) => ({ value: item.id, label: item.fullName })),
    [referenceData.teachers],
  );

  const parentOptions = useMemo(
    () => referenceData.parents.map((item) => ({ value: item.id, label: item.fullName })),
    [referenceData.parents],
  );

  const examOptions = useMemo(
    () => referenceData.exams.map((item) => ({ value: item.id, label: item.name })),
    [referenceData.exams],
  );

  const feeOptions = useMemo(
    () =>
      referenceData.fees.map((item) => ({
        value: item.id,
        label: `#${item.id} - ${item.studentName} - ${item.feeTypeName}`,
      })),
    [referenceData.fees],
  );

  const feeTypeOptions = useMemo(
    () => optionData(referenceData.feeTypes),
    [referenceData.feeTypes],
  );

  const roomOptions = useMemo(
    () => referenceData.rooms.map((item) => ({ value: item.id, label: `${item.roomNumber} - ${item.name}` })),
    [referenceData.rooms],
  );

  const transportRouteOptions = useMemo(
    () => referenceData.transportRoutes.map((item) => ({ value: item.id, label: `${item.routeCode} - ${item.name}` })),
    [referenceData.transportRoutes],
  );

  const transportDriverOptions = useMemo(
    () => referenceData.transportDrivers.map((item) => ({ value: item.id, label: item.fullName })),
    [referenceData.transportDrivers],
  );

  const transportVehicleOptions = useMemo(
    () =>
      referenceData.transportVehicles.map((item) => ({
        value: item.id,
        label: `${item.vehicleNo}${item.model ? ` - ${item.model}` : ""}`,
      })),
    [referenceData.transportVehicles],
  );

  const libraryBookOptions = useMemo(
    () => referenceData.libraryBooks.map((item) => ({ value: item.id, label: `${item.isbn} - ${item.title}` })),
    [referenceData.libraryBooks],
  );

  const assignmentOptions = useMemo(
    () => referenceData.assignments.map((item) => ({ value: item.id, label: `${item.assignmentNo} - ${item.title}` })),
    [referenceData.assignments],
  );

  const assetOptions = useMemo(
    () => referenceData.assets.map((item) => ({ value: item.id, label: `${item.assetCode} - ${item.name}` })),
    [referenceData.assets],
  );

  const assetCategoryOptions = useMemo(
    () => referenceData.assetCategories.map((item) => ({ value: item.name, label: item.name })),
    [referenceData.assetCategories],
  );

  const assetCategoryIdOptions = useMemo(
    () => referenceData.assetCategories.map((item) => ({ value: item.id, label: item.name })),
    [referenceData.assetCategories],
  );

  const assetLocationOptions = useMemo(
    () => optionData(referenceData.assetLocations),
    [referenceData.assetLocations],
  );

  const assetLocationNameOptions = useMemo(
    () => referenceData.assetLocations.map((item) => ({ value: item.name, label: item.name })),
    [referenceData.assetLocations],
  );

  const procurementVendorOptions = useMemo(
    () => optionData(referenceData.procurementVendors),
    [referenceData.procurementVendors],
  );

  const procurementRequestOptions = useMemo(
    () =>
      referenceData.procurementRequests.map((item) => ({
        value: item.id,
        label: `${item.requestNumber} - ${item.title}`,
      })),
    [referenceData.procurementRequests],
  );

  const purchaseOrderOptions = useMemo(
    () =>
      referenceData.purchaseOrders.map((item) => ({
        value: item.id,
        label: `${item.orderNumber} - ${item.vendorName}`,
      })),
    [referenceData.purchaseOrders],
  );

  const activeTab: TabKey = isTabKey(section) ? section : "structure";
  const activeTitle = t(tabTitleConfig[activeTab].key, {
    defaultValue: tabTitleConfig[activeTab].defaultValue,
  });

  const openDialog = (kind: DialogKind, overrides: FormState = {}) => {
    setDialogKind(kind);
    setMessage(null);
    setError(null);
    setForm({ ...getInitialForm(kind, referenceData, students), ...overrides });
  };

  const closeDialog = () => {
    if (isSaving) {
      return;
    }

    setDialogKind(null);
    setForm({});
  };

  const updateForm = (key: string, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!dialogKind) {
      return;
    }

    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      await submitDialog(dialogKind, form);
      setMessage(t("education.saved", { defaultValue: "Saved." }));
      setDialogKind(null);
      setForm({});
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const runWorkflow: WorkflowRunner = async (action) => {
    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      await action();
      setMessage(t("education.saved", { defaultValue: "Saved." }));
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const submitDialog = async (kind: DialogKind, values: FormState) => {
    switch (kind) {
      case "academicYear":
        await createAcademicYear({
          name: values.name,
          startDate: values.startDate,
          endDate: values.endDate,
          isCurrent: values.isCurrent === "true",
        });
        break;
      case "room":
        await createRoom({
          roomNumber: values.roomNumber,
          name: values.name,
          location: optional(values.location),
          capacity: numberValue(values.capacity),
        });
        break;
      case "class":
        await createSchoolClass({
          name: values.name,
          description: optional(values.description),
          academicYearId: numberValue(values.academicYearId),
        });
        break;
      case "section":
        await createSection({
          classId: numberValue(values.classId),
          name: values.name,
          capacity: numberValue(values.capacity),
          roomId: numberValue(values.roomId),
        });
        break;
      case "subject":
        await createSubject({
          name: values.name,
          code: values.code,
          description: optional(values.description),
          isActive: values.isActive === "true",
        });
        break;
      case "teacher":
        await createTeacher({
          employeeNo: values.employeeNo,
          firstName: values.firstName,
          lastName: values.lastName,
          email: optional(values.email),
          phone: optional(values.phone),
          qualification: optional(values.qualification),
        });
        break;
      case "parent":
        await createParent({
          firstName: values.firstName,
          lastName: values.lastName,
          email: optional(values.email),
          phone: optional(values.phone),
          address: optional(values.address),
        });
        break;
      case "student":
        await createStudent({
          admissionNo: values.admissionNo,
          sectionId: numberValue(values.sectionId),
          firstName: values.firstName,
          lastName: values.lastName,
          dob: optional(values.dob),
          gender: optional(values.gender),
          email: optional(values.email),
          phone: optional(values.phone),
          guardianEmail: optional(values.guardianEmail),
          guardianPhone: optional(values.guardianPhone),
        });
        break;
      case "classSubject":
        await assignClassSubject({
          classId: numberValue(values.classId),
          subjectId: numberValue(values.subjectId),
          academicYearId: numberValue(values.academicYearId),
        });
        break;
      case "teacherSubject":
        await assignTeacherSubject({
          teacherId: numberValue(values.teacherId),
          subjectId: numberValue(values.subjectId),
          academicYearId: numberValue(values.academicYearId),
        });
        break;
      case "studentParent":
        await linkStudentParent({
          studentId: numberValue(values.studentId),
          parentId: numberValue(values.parentId),
          relationship: values.relationship,
        });
        break;
      case "attendance":
        await recordAttendance({
          studentId: numberValue(values.studentId),
          date: values.date,
          status: values.status,
          remarks: optional(values.remarks),
        });
        break;
      case "exam":
        await createExam({
          name: values.name,
          classId: numberValue(values.classId),
          examDate: values.examDate,
          totalMarks: numberValue(values.totalMarks),
        });
        break;
      case "marks":
        await recordMarks({
          studentId: numberValue(values.studentId),
          examId: numberValue(values.examId),
          obtainedMarks: numberValue(values.obtainedMarks),
          grade: optional(values.grade),
        });
        break;
      case "feeType":
        await createFeeType({
          name: values.name,
          description: optional(values.description),
        });
        break;
      case "fee":
        await createFee({
          studentId: numberValue(values.studentId),
          feeTypeId: numberValue(values.feeTypeId),
          amount: numberValue(values.amount),
          dueDate: values.dueDate,
          status: values.status,
        });
        break;
      case "payment":
        await recordPayment({
          feeId: numberValue(values.feeId),
          amount: numberValue(values.amount),
          paymentDate: values.paymentDate,
          mode: values.mode,
          transactionId: optional(values.transactionId),
          receiptNo: optional(values.receiptNo),
        });
        break;
      case "admissionApplication":
        await createAdmissionApplication({
          applicationNo: values.applicationNo,
          applicantName: values.applicantName,
          guardianName: optional(values.guardianName),
          email: optional(values.email),
          phone: optional(values.phone),
          appliedClassId: numberValue(values.appliedClassId),
          applicationDate: values.applicationDate,
          status: values.status,
          notes: optional(values.notes),
        });
        break;
      case "transportRoute":
        await createTransportRoute({
          routeCode: values.routeCode,
          name: values.name,
          vehicleId: optionalNumberValue(values.vehicleId),
          vehicleNo: optional(values.vehicleNo),
          driverId: optionalNumberValue(values.driverId),
          driverName: optional(values.driverName),
          driverPhone: optional(values.driverPhone),
          capacity: numberValue(values.capacity),
          status: values.status,
        });
        break;
      case "transportDriver":
        await createTransportDriver({
          fullName: values.fullName,
          phone: optional(values.phone),
          licenseNo: optional(values.licenseNo),
          licenseExpiry: optional(values.licenseExpiry),
          status: values.status,
        });
        break;
      case "transportVehicle":
        await createTransportVehicle({
          vehicleNo: values.vehicleNo,
          plateNo: optional(values.plateNo),
          model: optional(values.model),
          capacity: numberValue(values.capacity),
          status: values.status,
        });
        break;
      case "studentTransport":
        await assignStudentTransport({
          studentId: numberValue(values.studentId),
          transportRouteId: numberValue(values.transportRouteId),
          pickupPoint: values.pickupPoint,
          dropoffPoint: optional(values.dropoffPoint),
          feeAmount: numberValue(values.feeAmount),
          startDate: values.startDate,
          status: values.status,
        });
        break;
      case "communicationMessage":
        await createCommunicationMessage({
          channel: values.channel,
          audience: values.audience,
          subject: values.subject,
          body: values.body,
          recipientCount: numberValue(values.recipientCount),
          status: values.status,
          scheduledAt: new Date(values.scheduledAt).toISOString(),
          classId: optionalNumberValue(values.classId),
          sectionId: optionalNumberValue(values.sectionId),
          transportRouteId: optionalNumberValue(values.transportRouteId),
        });
        break;
      case "libraryBook":
        await createLibraryBook({
          isbn: values.isbn,
          title: values.title,
          author: optional(values.author),
          category: optional(values.category),
          copiesTotal: numberValue(values.copiesTotal),
          copiesAvailable: numberValue(values.copiesAvailable),
          status: values.status,
        });
        break;
      case "libraryLoan":
        await recordLibraryLoan({
          bookId: numberValue(values.bookId),
          studentId: numberValue(values.studentId),
          issueDate: values.issueDate,
          dueDate: values.dueDate,
          returnDate: optional(values.returnDate),
          status: values.status,
        });
        break;
      case "assignment":
        await createAssignment({
          assignmentNo: values.assignmentNo,
          title: values.title,
          description: optional(values.description),
          classId: numberValue(values.classId),
          sectionId: optionalNumberValue(values.sectionId),
          subjectId: numberValue(values.subjectId),
          teacherId: optionalNumberValue(values.teacherId),
          assignedDate: values.assignedDate,
          dueDate: values.dueDate,
          totalMarks: numberValue(values.totalMarks),
          status: values.status,
        });
        break;
      case "assignmentSubmission":
        await createAssignmentSubmission({
          assignmentId: numberValue(values.assignmentId),
          studentId: numberValue(values.studentId),
          submittedAt: optionalDateTimeValue(values.submittedAt),
          status: values.status,
          obtainedMarks: optionalNumberValue(values.obtainedMarks),
          feedback: optional(values.feedback),
        });
        break;
      case "asset":
        await createAsset({
          assetCode: values.assetCode,
          name: values.name,
          category: values.category,
          brand: optional(values.brand),
          model: optional(values.model),
          serialNumber: optional(values.serialNumber),
          location: values.location,
          assignedTo: optional(values.assignedTo),
          status: values.status,
          condition: values.condition,
          purchaseDate: values.purchaseDate,
          purchaseCost: numberValue(values.purchaseCost),
          currentValue: numberValue(values.currentValue),
          warrantyExpiry: optional(values.warrantyExpiry),
          nextMaintenanceDate: optional(values.nextMaintenanceDate),
          supplier: optional(values.supplier),
          notes: optional(values.notes),
        });
        break;
      case "assetCategory":
        await createAssetCategory({
          name: values.name,
          description: optional(values.description),
          depreciationRate: numberValue(values.depreciationRate),
          maintenanceCycle: numberValue(values.maintenanceCycle),
        });
        break;
      case "assetLocation":
        await createAssetLocation({
          name: values.name,
          locationType: values.locationType,
          building: optional(values.building),
          floor: optional(values.floor),
          roomNumber: optional(values.roomNumber),
          responsiblePersonId: optionalNumberValue(values.responsiblePersonId),
          responsiblePerson: optional(values.responsiblePerson),
        });
        break;
      case "assetAssignment":
        await createAssetAssignment({
          assetId: numberValue(values.assetId),
          assignedToType: values.assignedToType,
          assignedToId: optionalNumberValue(values.assignedToId),
          assignedTo: values.assignedTo,
          locationId: optionalNumberValue(values.locationId),
          assignedBy: optional(values.assignedBy),
          assignedAt: optionalDateTimeValue(values.assignedAt),
          expectedReturnAt: optionalDateTimeValue(values.expectedReturnAt),
          returnCondition: optional(values.returnCondition),
        });
        break;
      case "assetMaintenance":
        await createAssetMaintenance({
          assetId: numberValue(values.assetId),
          issueTitle: values.issueTitle,
          issueDescription: optional(values.issueDescription),
          priority: values.priority,
          status: values.status,
          reportedAt: optionalDateTimeValue(values.reportedAt),
          startedAt: optionalDateTimeValue(values.startedAt),
          completedAt: optionalDateTimeValue(values.completedAt),
          actualCost: optionalNumberValue(values.actualCost),
        });
        break;
      case "assetDocument":
        await createAssetDocument({
          assetId: numberValue(values.assetId),
          documentType: values.documentType,
          fileName: values.fileName,
          fileUrl: optional(values.fileUrl),
          uploadedBy: optional(values.uploadedBy),
          uploadedAt: optionalDateTimeValue(values.uploadedAt),
        });
        break;
      case "procurementVendor":
        await createProcurementVendor({
          name: values.name,
          contactPerson: optional(values.contactPerson),
          email: optional(values.email),
          phone: optional(values.phone),
          address: optional(values.address),
          status: values.status,
        });
        break;
      case "procurementRequest":
        await createProcurementRequest({
          requestNumber: values.requestNumber,
          title: values.title,
          description: optional(values.description),
          requestedBy: values.requestedBy,
          requestedDate: values.requestedDate,
          requiredByDate: optional(values.requiredByDate),
          priority: values.priority,
          status: values.status,
          estimatedCost: numberValue(values.estimatedCost),
          vendorId: optionalNumberValue(values.vendorId),
          assetCategoryId: optionalNumberValue(values.assetCategoryId),
          assetId: optionalNumberValue(values.assetId),
          approvedBy: optional(values.approvedBy),
          approvedDate: optional(values.approvedDate),
        });
        break;
      case "purchaseOrder":
        await createPurchaseOrder({
          orderNumber: values.orderNumber,
          procurementRequestId: numberValue(values.procurementRequestId),
          vendorId: numberValue(values.vendorId),
          orderDate: values.orderDate,
          expectedDeliveryDate: optional(values.expectedDeliveryDate),
          status: values.status,
          totalAmount: numberValue(values.totalAmount),
          notes: optional(values.notes),
        });
        break;
      case "purchaseOrderItem":
        await createPurchaseOrderItem({
          purchaseOrderId: numberValue(values.purchaseOrderId),
          itemName: values.itemName,
          quantity: numberValue(values.quantity),
          unitCost: numberValue(values.unitCost),
        });
        break;
      case "noticeEvent":
        await createNoticeEvent({
          classId: optionalNumberValue(values.classId),
          sectionId: optionalNumberValue(values.sectionId),
          title: values.title,
          category: values.category,
          audience: values.audience,
          startDate: values.startDate,
          endDate: values.endDate,
          status: values.status,
          description: optional(values.description),
        });
        break;
    }
  };

  return (
    <Page title={activeTitle}>
      <div className="transition-content w-full px-(--margin-x) py-5 lg:py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-gray-500 dark:text-dark-300">
              {t("education.subtitle", { defaultValue: "School" })}
            </p>
            <h1 className="mt-1 truncate text-2xl font-semibold text-gray-900 dark:text-dark-50">
              {activeTitle}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              isIcon
              variant="outlined"
              className="size-9 rounded-lg"
              onClick={() => void load()}
              title={t("common.refresh")}
            >
              <ArrowPathIcon className="size-5" />
            </Button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error dark:text-error-light">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-4 rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success dark:text-success-light">
            {message}
          </div>
        )}

        {activeTab !== "assets" && activeTab !== "procurement" && activeTab !== "students" && activeTab !== "academic" && activeTab !== "attendance" && activeTab !== "examination" && activeTab !== "assignments" && activeTab !== "fee" && activeTab !== "staff" && activeTab !== "library" && activeTab !== "transport" && activeTab !== "communication" && activeTab !== "notices" && activeTab !== "reports" && (
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 2xl:grid-cols-7">
            <MetricCard label="Academic Years" value={referenceData.academicYears.length} icon={CalendarDaysIcon} />
            <MetricCard label="Admissions" value={referenceData.admissionApplications.length} icon={ClipboardDocumentListIcon} />
            <MetricCard label="Students" value={students.length} icon={UsersIcon} />
            <MetricCard label="Subjects" value={referenceData.subjects.length} icon={BookOpenIcon} />
            <MetricCard label="Fees" value={referenceData.fees.length} icon={BanknotesIcon} />
            <MetricCard label="Routes" value={referenceData.transportRoutes.length} icon={TruckIcon} />
            <MetricCard label="Notices" value={referenceData.noticeEvents.length} icon={MegaphoneIcon} />
          </div>
        )}

        <div className="mt-5">
          {activeTab === "structure" && (
            <StructureTab
              data={referenceData}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "people" && (
            <PeopleTab
              data={referenceData}
              students={students}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "learning" && (
            <LearningTab
              data={referenceData}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "finance" && (
            <FinanceTab
              data={referenceData}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "admissions" && (
            <AdmissionTab
              data={referenceData}
              isLoading={isLoading}
              isBusy={isSaving}
              onOpen={openDialog}
              onWorkflow={runWorkflow}
            />
          )}
          {activeTab === "students" && (
            <StudentManagementTab
              data={referenceData}
              students={students}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "academic" && (
            <AcademicManagementTab
              data={referenceData}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "attendance" && (
            <AttendanceTab
              data={referenceData}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "examination" && (
            <ExaminationTab
              data={referenceData}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "assignments" && (
            <AssignmentManagementTab
              data={referenceData}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "fee" && (
            <FeeManagementTab
              data={referenceData}
              isLoading={isLoading}
              isBusy={isSaving}
              onOpen={openDialog}
              onWorkflow={runWorkflow}
            />
          )}
          {activeTab === "staff" && (
            <StaffManagementTab
              data={referenceData}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "assets" && (
            <AssetManagementTab
              data={referenceData}
              isLoading={isLoading}
              isBusy={isSaving}
              onOpen={openDialog}
              onWorkflow={runWorkflow}
            />
          )}
          {activeTab === "procurement" && (
            <ProcurementManagementTab
              data={referenceData}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "library" && (
            <LibraryTab
              data={referenceData}
              isLoading={isLoading}
              isBusy={isSaving}
              onOpen={openDialog}
              onWorkflow={runWorkflow}
            />
          )}
          {activeTab === "transport" && (
            <TransportTab
              data={referenceData}
              isLoading={isLoading}
              onOpen={openDialog}
            />
          )}
          {activeTab === "communication" && (
            <CommunicationTab
              data={referenceData}
              isLoading={isLoading}
              isBusy={isSaving}
              onOpen={openDialog}
              onWorkflow={runWorkflow}
            />
          )}
          {activeTab === "notices" && (
            <NoticeEventTab
              data={referenceData}
              isLoading={isLoading}
              isBusy={isSaving}
              onOpen={openDialog}
              onWorkflow={runWorkflow}
            />
          )}
          {activeTab === "reports" && (
            <ReportsTab
              data={referenceData}
              students={students}
              isLoading={isLoading}
            />
          )}
        </div>
      </div>

      <Transition appear show={dialogKind !== null} as={Fragment}>
        <Dialog as="div" className="relative z-100" onClose={closeDialog}>
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/45 backdrop-blur-xs dark:bg-black/60" />
          </TransitionChild>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <TransitionChild
                as={Fragment}
                enter="ease-out duration-200"
                enterFrom="opacity-0 translate-y-4"
                enterTo="opacity-100 translate-y-0"
                leave="ease-in duration-150"
                leaveFrom="opacity-100 translate-y-0"
                leaveTo="opacity-0 translate-y-4"
              >
                <DialogPanel className={`w-full rounded-lg bg-white p-5 shadow-xl dark:bg-dark-700 ${dialogKind === "asset" ? "max-w-5xl" : "max-w-2xl"}`}>
                  <form onSubmit={handleSubmit}>
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-dark-50">
                        {dialogKind ? dialogTitle(dialogKind) : ""}
                      </h2>
                      <Button
                        type="button"
                        isIcon
                        variant="flat"
                        className="size-8 rounded-lg"
                        onClick={closeDialog}
                      >
                        <XMarkIcon className="size-5" />
                      </Button>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {dialogKind &&
                        renderDialogFields({
                          kind: dialogKind,
                          form,
                          updateForm,
                          academicYearOptions,
                          classOptions,
                          roomOptions,
                          sectionOptions,
                          subjectOptions,
                          teacherOptions,
                          parentOptions,
                          studentOptions,
                          examOptions,
                          feeTypeOptions,
                          feeOptions,
                          transportRouteOptions,
                          transportDriverOptions,
                          transportVehicleOptions,
                          libraryBookOptions,
                          assignmentOptions,
                          assetOptions,
                          assetCategoryOptions,
                          assetCategoryIdOptions,
                          assetLocationOptions,
                          assetLocationNameOptions,
                          procurementVendorOptions,
                          procurementRequestOptions,
                          purchaseOrderOptions,
                        })}
                    </div>

                    <div className="mt-6 flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outlined"
                        className="h-9 rounded-lg px-4"
                        onClick={closeDialog}
                      >
                        {t("common.cancel")}
                      </Button>
                      <Button
                        type="submit"
                        color="primary"
                        className="h-9 rounded-lg px-4"
                        disabled={isSaving}
                      >
                        {isSaving ? t("education.saving", { defaultValue: "Saving" }) : t("education.save", { defaultValue: "Save" })}
                      </Button>
                    </div>
                  </form>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </Transition>
    </Page>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof AcademicCapIcon;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500 dark:text-dark-300">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-dark-50">
            {value}
          </p>
        </div>
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400">
          <Icon className="size-5" />
        </div>
      </div>
    </Card>
  );
}

function StructureTab({
  data,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  const sectionCapacityLabels = data.sections.map((section) => `${section.className} / ${section.name}`);
  const sectionCapacitySeries = [
    {
      name: "Students",
      data: data.sections.map((section) => section.studentCount),
    },
    {
      name: "Capacity",
      data: data.sections.map((section) => section.capacity),
    },
  ];
  const sectionCapacityOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb", "#10b981"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "top",
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "48%",
      },
    },
    xaxis: {
      categories: sectionCapacityLabels,
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };

  const classYearEntries = Object.entries(
    countBy(data.classes.map((item) => item.academicYearName || "Unknown")),
  );
  const classYearOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#8b5cf6"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        horizontal: true,
        barHeight: "44%",
      },
    },
    xaxis: {
      categories: classYearEntries.map(([year]) => year),
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };
  const classYearSeries = [
    {
      name: "Classes",
      data: classYearEntries.map(([, count]) => count),
    },
  ];

  const activeSubjects = data.subjects.filter((subject) => subject.isActive).length;
  const inactiveSubjects = Math.max(0, data.subjects.length - activeSubjects);
  const subjectStatusSeries = [activeSubjects, inactiveSubjects];
  const subjectStatusOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#10b981", "#64748b"],
    dataLabels: { enabled: false },
    labels: ["Active", "Inactive"],
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "bottom",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Subjects",
            },
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
      width: 2,
    },
  };

  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Academic Year", "academicYear"],
          ["Room", "room"],
          ["Class", "class"],
          ["Section", "section"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Section Capacity"
          subtitle="Students compared with available seats"
          footer={`${data.sections.length} section${data.sections.length === 1 ? "" : "s"} tracked`}
        >
          {data.sections.length > 0 ? (
            <Chart
              height={250}
              options={sectionCapacityOptions}
              series={sectionCapacitySeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No section capacity found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Classes By Academic Year"
          subtitle="Class distribution across academic years"
          footer={`${data.classes.length} class${data.classes.length === 1 ? "" : "es"} configured`}
        >
          {classYearEntries.length > 0 ? (
            <Chart
              height={250}
              options={classYearOptions}
              series={classYearSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No classes found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Subject Status"
          subtitle="Active and inactive academic subjects"
          footer={`${data.subjects.length} subject${data.subjects.length === 1 ? "" : "s"} configured`}
        >
          {data.subjects.length > 0 ? (
            <Chart
              height={250}
              options={subjectStatusOptions}
              series={subjectStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No subject status found" />
          )}
        </EducationGraphCard>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Classes"
          isLoading={isLoading}
          emptyText="No classes found"
          headers={["Class", "Academic Year", "Description"]}
          rows={data.classes.map((item) => [
            item.name,
            item.academicYearName,
            item.description ?? "None",
          ])}
        />
        <SimpleTable
          title="Sections"
          isLoading={isLoading}
          emptyText="No sections found"
          headers={["Section", "Class", "Room", "Capacity", "Students"]}
          rows={data.sections.map((item) => [
            item.name,
            item.className,
            item.roomName,
            item.capacity.toString(),
            item.studentCount.toString(),
          ])}
        />
        <SimpleTable
          title="Academic Years"
          isLoading={isLoading}
          emptyText="No academic years found"
          headers={["Name", "Start", "End", "Current"]}
          rows={data.academicYears.map((item: AcademicYearDto) => [
            item.name,
            item.startDate,
            item.endDate,
            item.isCurrent ? "Yes" : "No",
          ])}
        />
        <SimpleTable
          title="Rooms"
          isLoading={isLoading}
          emptyText="No rooms found"
          headers={["Room", "Name", "Location", "Capacity"]}
          rows={data.rooms.map((item) => [
            item.roomNumber,
            item.name,
            item.location ?? "None",
            item.capacity.toString(),
          ])}
        />
      </div>
    </div>
  );
}

function PeopleTab({
  data,
  students,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  students: StudentDto[];
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Student", "student"],
          ["Parent", "parent"],
          ["Teacher", "teacher"],
          ["Student Parent", "studentParent"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Students"
          isLoading={isLoading}
          emptyText="No students found"
          headers={["Student", "Grade", "Guardian"]}
          rows={students.map((item) => [
            `${item.fullName} (${item.studentNumber})`,
            item.gradeLevel,
            item.guardianEmail ?? "None",
          ])}
        />
        <SimpleTable
          title="Teachers"
          isLoading={isLoading}
          emptyText="No teachers found"
          headers={["Teacher", "Employee", "Email", "Qualification"]}
          rows={data.teachers.map((item) => [
            item.fullName,
            item.employeeNo,
            item.email ?? "None",
            item.qualification ?? "None",
          ])}
        />
        <SimpleTable
          title="Parents"
          isLoading={isLoading}
          emptyText="No parents found"
          headers={["Parent", "Email", "Phone"]}
          rows={data.parents.map((item) => [
            item.fullName,
            item.email ?? "None",
            item.phone ?? "None",
          ])}
        />
      </div>
    </div>
  );
}

function LearningTab({
  data,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Subject", "subject"],
          ["Class Subject", "classSubject"],
          ["Teacher Subject", "teacherSubject"],
          ["Attendance", "attendance"],
          ["Exam", "exam"],
          ["Marks", "marks"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Subjects"
          isLoading={isLoading}
          emptyText="No subjects found"
          headers={["Code", "Subject", "Status"]}
          rows={data.subjects.map((item) => [
            item.code,
            item.name,
            item.isActive ? "Active" : "Inactive",
          ])}
        />
        <SimpleTable
          title="Exams"
          isLoading={isLoading}
          emptyText="No exams found"
          headers={["Exam", "Class", "Date", "Marks"]}
          rows={data.exams.map((item) => [
            item.name,
            item.className,
            item.examDate,
            item.totalMarks.toString(),
          ])}
        />
      </div>
    </div>
  );
}

function FinanceTab({
  data,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Fee Type", "feeType"],
          ["Fee", "fee"],
          ["Payment", "payment"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Fees"
          isLoading={isLoading}
          emptyText="No fees found"
          headers={["ID", "Student", "Type", "Amount", "Due", "Status"]}
          rows={data.fees.map((item) => [
            item.id.toString(),
            item.studentName,
            item.feeTypeName,
            item.amount.toString(),
            item.dueDate,
            item.status,
          ])}
        />
        <SimpleTable
          title="Fee Types"
          isLoading={isLoading}
          emptyText="No fee types found"
          headers={["Name", "Description"]}
          rows={data.feeTypes.map((item) => [
            item.name,
            item.description ?? "None",
          ])}
        />
      </div>
    </div>
  );
}

function AdmissionTab({
  data,
  isLoading,
  isBusy,
  onOpen,
  onWorkflow,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  isBusy: boolean;
  onOpen: (kind: DialogKind) => void;
  onWorkflow: WorkflowRunner;
}) {
  return (
    <div className="space-y-4">
      <ActionBar actions={[["Admission Application", "admissionApplication"]]} onOpen={onOpen} />
      <SimpleTable
        title="Admission Applications"
        isLoading={isLoading}
        emptyText="No admission applications found"
        headers={["Application", "Applicant", "Class", "Guardian", "Date", "Status", "Actions"]}
        rows={data.admissionApplications.map((item) => [
          item.applicationNo,
          item.applicantName,
          item.appliedClassName,
          item.guardianName ?? "None",
          item.applicationDate,
          item.status,
          admissionActions(item, isBusy, onWorkflow),
        ])}
      />
    </div>
  );
}

function StudentManagementTab({
  data,
  students,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  students: StudentDto[];
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  const gradeCounts = countBy(students.map((student) => student.gradeLevel || "Unknown"));
  const gradeLabels = Object.keys(gradeCounts);
  const gradeSeries = [
    {
      name: "Students",
      data: Object.values(gradeCounts),
    },
  ];
  const gradeOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e5e7eb",
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        horizontal: true,
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${value} students`,
      },
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories: gradeLabels,
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };
  const statusCounts = countBy(students.map((student) => student.status || "Unknown"));
  const statusLabels = Object.keys(statusCounts);
  const statusSeries = Object.values(statusCounts);
  const statusOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#10b981", "#f59e0b", "#64748b", "#ef4444"],
    dataLabels: { enabled: false },
    labels: statusLabels,
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "bottom",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Students",
            },
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
      width: 2,
    },
  };
  const studentsWithGuardian = students.filter((student) => Boolean(student.guardianEmail)).length;
  const studentsWithoutGuardian = Math.max(0, students.length - studentsWithGuardian);
  const guardianSeries = [studentsWithGuardian, studentsWithoutGuardian];
  const guardianOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb", "#f59e0b"],
    dataLabels: { enabled: false },
    labels: ["With Guardian", "Missing Guardian"],
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "bottom",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Coverage",
            },
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
      width: 2,
    },
  };

  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Student", "student"],
          ["Parent", "parent"],
          ["Student Parent", "studentParent"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Students By Grade"
          subtitle="Enrollment distribution across grade levels"
          footer={`${students.length} total students`}
        >
          {gradeLabels.length > 0 ? (
            <Chart
              height={250}
              options={gradeOptions}
              series={gradeSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No students found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Student Status"
          subtitle="Active and inactive student split"
          footer={`${statusSeries.reduce((sum, value) => sum + value, 0)} status records`}
        >
          {statusSeries.length > 0 ? (
            <Chart
              height={250}
              options={statusOptions}
              series={statusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No student status found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Guardian Coverage"
          subtitle="Students linked to guardian contact details"
          footer={`${data.parents.length} parent records`}
        >
          {students.length > 0 ? (
            <Chart
              height={250}
              options={guardianOptions}
              series={guardianSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No guardian coverage found" />
          )}
        </EducationGraphCard>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Students"
          isLoading={isLoading}
          emptyText="No students found"
          headers={["Student", "Grade", "Guardian", "Status"]}
          rows={students.map((item) => [
            `${item.fullName} (${item.studentNumber})`,
            item.gradeLevel,
            item.guardianEmail ?? "None",
            item.status,
          ])}
        />
        <SimpleTable
          title="Parents"
          isLoading={isLoading}
          emptyText="No parents found"
          headers={["Parent", "Email", "Phone"]}
          rows={data.parents.map((item) => [
            item.fullName,
            item.email ?? "None",
            item.phone ?? "None",
          ])}
        />
      </div>
    </div>
  );
}

function AcademicManagementTab({
  data,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  const sectionCapacityLabels = data.sections.map(
    (section) => `${section.className} / ${section.name}`,
  );
  const sectionCapacitySeries = [
    {
      name: "Students",
      data: data.sections.map((section) => section.studentCount),
    },
    {
      name: "Capacity",
      data: data.sections.map((section) => section.capacity),
    },
  ];
  const sectionCapacityOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb", "#10b981"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "top",
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "48%",
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${value} seats`,
      },
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories: sectionCapacityLabels,
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };

  const classYearEntries = Object.entries(
    countBy(data.classes.map((item) => item.academicYearName || "Unknown")),
  );
  const classYearSeries = [
    {
      name: "Classes",
      data: classYearEntries.map(([, count]) => count),
    },
  ];
  const classYearOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#8b5cf6"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        barHeight: "44%",
        borderRadius: 6,
        horizontal: true,
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${value} classes`,
      },
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories: classYearEntries.map(([year]) => year),
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };

  const activeSubjects = data.subjects.filter((subject) => subject.isActive).length;
  const inactiveSubjects = Math.max(0, data.subjects.length - activeSubjects);
  const subjectStatusSeries = [activeSubjects, inactiveSubjects];
  const subjectStatusOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#10b981", "#64748b"],
    dataLabels: { enabled: false },
    labels: ["Active", "Inactive"],
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "bottom",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Subjects",
            },
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
      width: 2,
    },
  };

  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Academic Year", "academicYear"],
          ["Room", "room"],
          ["Class", "class"],
          ["Section", "section"],
          ["Subject", "subject"],
          ["Class Subject", "classSubject"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Section Capacity"
          subtitle="Students compared with available seats"
          footer={`${data.sections.length} section${data.sections.length === 1 ? "" : "s"} tracked`}
        >
          {data.sections.length > 0 ? (
            <Chart
              height={250}
              options={sectionCapacityOptions}
              series={sectionCapacitySeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No section capacity found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Classes By Academic Year"
          subtitle="Class distribution across academic years"
          footer={`${data.classes.length} class${data.classes.length === 1 ? "" : "es"} configured`}
        >
          {classYearEntries.length > 0 ? (
            <Chart
              height={250}
              options={classYearOptions}
              series={classYearSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No classes found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Subject Status"
          subtitle="Active and inactive academic subjects"
          footer={`${data.subjects.length} subject${data.subjects.length === 1 ? "" : "s"} configured`}
        >
          {data.subjects.length > 0 ? (
            <Chart
              height={250}
              options={subjectStatusOptions}
              series={subjectStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No subject status found" />
          )}
        </EducationGraphCard>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Classes"
          isLoading={isLoading}
          emptyText="No classes found"
          headers={["Class", "Academic Year", "Description"]}
          rows={data.classes.map((item) => [
            item.name,
            item.academicYearName,
            item.description ?? "None",
          ])}
        />
        <SimpleTable
          title="Sections"
          isLoading={isLoading}
          emptyText="No sections found"
          headers={["Section", "Class", "Room", "Capacity", "Students"]}
          rows={data.sections.map((item) => [
            item.name,
            item.className,
            item.roomName,
            item.capacity.toString(),
            item.studentCount.toString(),
          ])}
        />
        <SimpleTable
          title="Subjects"
          isLoading={isLoading}
          emptyText="No subjects found"
          headers={["Code", "Subject", "Status"]}
          rows={data.subjects.map((item) => [
            item.code,
            item.name,
            item.isActive ? "Active" : "Inactive",
          ])}
        />
        <SimpleTable
          title="Academic Years"
          isLoading={isLoading}
          emptyText="No academic years found"
          headers={["Name", "Start", "End", "Current"]}
          rows={data.academicYears.map((item) => [
            item.name,
            item.startDate,
            item.endDate,
            item.isCurrent ? "Yes" : "No",
          ])}
        />
      </div>
    </div>
  );
}

function AttendanceTab({
  data,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  const [statusPeriod, setStatusPeriod] = useState<GraphPeriod>("daily");
  const [trendPeriod, setTrendPeriod] = useState<GraphPeriod>("daily");
  const [volumePeriod, setVolumePeriod] = useState<GraphPeriod>("daily");

  const statusAttendances = filterRecordsByLatestPeriod(data.attendances, statusPeriod, (item) => item.date);
  const volumeAttendances = filterRecordsByLatestPeriod(data.attendances, volumePeriod, (item) => item.date);
  const attendanceStatusCounts = countBy(statusAttendances.map((item) => item.status || "Unknown"));
  const attendanceStatusLabels = Object.keys(attendanceStatusCounts);
  const attendanceStatusSeries = Object.values(attendanceStatusCounts);
  const attendanceStatusOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb", "#f59e0b", "#ef4444", "#64748b"],
    dataLabels: { enabled: false },
    labels: attendanceStatusLabels,
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "bottom",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Records",
            },
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
      width: 2,
    },
  };

  const attendanceTrendEntries = summarizeRecordsByPeriod(data.attendances, trendPeriod, (item) => item.date);
  const attendanceTrendUnit = trendPeriod === "daily" ? "day" : trendPeriod === "monthly" ? "month" : "year";
  const attendanceTrendOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "42%",
      },
    },
    xaxis: {
      categories: attendanceTrendEntries.map(([date]) => getGraphPeriodLabel(date, trendPeriod)),
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };
  const attendanceTrendSeries = [
    {
      name: "Records",
      data: attendanceTrendEntries.map(([, count]) => count),
    },
  ];

  const studentAttendanceVolume = Object.entries(
    countBy(volumeAttendances.map((item) => item.studentName || "Unknown")),
  )
    .sort(([, firstCount], [, secondCount]) => secondCount - firstCount)
    .slice(0, 6);
  const studentAttendanceOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#10b981"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        horizontal: true,
        barHeight: "48%",
      },
    },
    xaxis: {
      categories: studentAttendanceVolume.map(([studentName]) => studentName),
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };
  const studentAttendanceSeries = [
    {
      name: "Records",
      data: studentAttendanceVolume.map(([, count]) => count),
    },
  ];

  return (
    <div className="space-y-4">
      <ActionBar actions={[["Attendance", "attendance"]]} onOpen={onOpen} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Attendance Status"
          footer={`${statusAttendances.length} attendance record${statusAttendances.length === 1 ? "" : "s"}`}
          headerAction={
            <GraphPeriodToggle
              value={statusPeriod}
              onChange={setStatusPeriod}
            />
          }
        >
          {attendanceStatusSeries.length > 0 ? (
            <Chart
              height={250}
              options={attendanceStatusOptions}
              series={attendanceStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No attendance status found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Daily Attendance"
          footer={`${attendanceTrendEntries.length} recorded ${attendanceTrendUnit}${attendanceTrendEntries.length === 1 ? "" : "s"}`}
          headerAction={
            <GraphPeriodToggle
              value={trendPeriod}
              onChange={setTrendPeriod}
            />
          }
        >
          {attendanceTrendEntries.length > 0 ? (
            <Chart
              height={250}
              options={attendanceTrendOptions}
              series={attendanceTrendSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No daily attendance found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Student Attendance Volume"
          footer={`${studentAttendanceVolume.length} student${studentAttendanceVolume.length === 1 ? "" : "s"} with records`}
          headerAction={
            <GraphPeriodToggle
              value={volumePeriod}
              onChange={setVolumePeriod}
            />
          }
        >
          {studentAttendanceVolume.length > 0 ? (
            <Chart
              height={250}
              options={studentAttendanceOptions}
              series={studentAttendanceSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No student attendance found" />
          )}
        </EducationGraphCard>
      </div>
      <SimpleTable
        title="Attendance"
        isLoading={isLoading}
        emptyText="No attendance records found"
        headers={["Student", "Date", "Status", "Remarks"]}
        rows={data.attendances.map((item) => [
          item.studentName,
          item.date,
          item.status,
          item.remarks ?? "None",
        ])}
      />
    </div>
  );
}

function ExaminationTab({
  data,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  const [gradePeriod, setGradePeriod] = useState<GraphPeriod>("daily");
  const [classExamPeriod, setClassExamPeriod] = useState<GraphPeriod>("daily");
  const [averageMarksPeriod, setAverageMarksPeriod] = useState<GraphPeriod>("daily");
  const gradeExams = filterRecordsByLatestPeriod(data.exams, gradePeriod, (item) => item.examDate);
  const gradeExamIds = new Set(gradeExams.map((item) => item.id));
  const gradeMarks = data.marks.filter((item) => gradeExamIds.has(item.examId));
  const classExamExams = filterRecordsByLatestPeriod(data.exams, classExamPeriod, (item) => item.examDate);
  const averageMarksExams = filterRecordsByLatestPeriod(data.exams, averageMarksPeriod, (item) => item.examDate);

  const gradeCounts = countBy(gradeMarks.map((item) => item.grade || "Ungraded"));
  const gradeLabels = Object.keys(gradeCounts);
  const gradeSeries = Object.values(gradeCounts);
  const gradeOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444"],
    dataLabels: { enabled: false },
    labels: gradeLabels,
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "bottom",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Marks",
            },
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
      width: 2,
    },
  };

  const classExamEntries = Object.entries(
    countBy(classExamExams.map((item) => item.className || "Unknown")),
  );
  const classExamSeries = [
    {
      name: "Exams",
      data: classExamEntries.map(([, count]) => count),
    },
  ];
  const classExamOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "42%",
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${value} exams`,
      },
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories: classExamEntries.map(([className]) => className),
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };

  const averageMarksByExam = averageMarksExams.map((exam) => {
    const examMarks = data.marks.filter((mark) => mark.examId === exam.id);
    const average =
      examMarks.length === 0
        ? 0
        : Math.round(
            (examMarks.reduce((sum, mark) => sum + mark.obtainedMarks, 0) / examMarks.length) * 10,
          ) / 10;

    return {
      average,
      examName: exam.name,
    };
  });
  const averageMarksSeries = [
    {
      name: "Average Marks",
      data: averageMarksByExam.map((item) => item.average),
    },
  ];
  const averageMarksOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#10b981"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        barHeight: "48%",
        borderRadius: 6,
        horizontal: true,
      },
    },
    tooltip: {
      y: {
        formatter: (value) => `${value} marks`,
      },
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories: averageMarksByExam.map((item) => item.examName),
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };

  return (
    <div className="space-y-4">
      <ActionBar actions={[["Exam", "exam"], ["Marks", "marks"]]} onOpen={onOpen} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Grade Distribution"
          footer={`${gradeMarks.length} mark record${gradeMarks.length === 1 ? "" : "s"}`}
          headerAction={
            <GraphPeriodToggle
              value={gradePeriod}
              onChange={setGradePeriod}
            />
          }
        >
          {gradeSeries.length > 0 ? (
            <Chart
              height={250}
              options={gradeOptions}
              series={gradeSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No grade data found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Exams By Class"
          footer={`${classExamExams.length} exam${classExamExams.length === 1 ? "" : "s"} scheduled`}
          headerAction={
            <GraphPeriodToggle
              value={classExamPeriod}
              onChange={setClassExamPeriod}
            />
          }
        >
          {classExamEntries.length > 0 ? (
            <Chart
              height={250}
              options={classExamOptions}
              series={classExamSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No exams found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Average Marks By Exam"
          footer={`${averageMarksByExam.filter((item) => item.average > 0).length} exam${averageMarksByExam.filter((item) => item.average > 0).length === 1 ? "" : "s"} with marks`}
          headerAction={
            <GraphPeriodToggle
              value={averageMarksPeriod}
              onChange={setAverageMarksPeriod}
            />
          }
        >
          {averageMarksByExam.length > 0 ? (
            <Chart
              height={250}
              options={averageMarksOptions}
              series={averageMarksSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No average marks found" />
          )}
        </EducationGraphCard>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Exams"
          isLoading={isLoading}
          emptyText="No exams found"
          headers={["Exam", "Class", "Date", "Total Marks"]}
          rows={data.exams.map((item) => [
            item.name,
            item.className,
            item.examDate,
            item.totalMarks.toString(),
          ])}
        />
        <SimpleTable
          title="Marks"
          isLoading={isLoading}
          emptyText="No marks found"
          headers={["Student", "Exam", "Marks", "Grade"]}
          rows={data.marks.map((item) => [
            item.studentName,
            item.examName,
            item.obtainedMarks.toString(),
            item.grade ?? "None",
          ])}
        />
      </div>
    </div>
  );
}

function FeeManagementTab({
  data,
  isLoading,
  isBusy,
  onOpen,
  onWorkflow,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  isBusy: boolean;
  onOpen: (kind: DialogKind, overrides?: FormState) => void;
  onWorkflow: WorkflowRunner;
}) {
  const [feeStatusPeriod, setFeeStatusPeriod] = useState<GraphPeriod>("daily");
  const [feeAmountPeriod, setFeeAmountPeriod] = useState<GraphPeriod>("daily");
  const [paymentModePeriod, setPaymentModePeriod] = useState<GraphPeriod>("daily");
  const feeStatusFees = filterRecordsByLatestPeriod(data.fees, feeStatusPeriod, (item) => item.dueDate);
  const feeAmountFees = filterRecordsByLatestPeriod(data.fees, feeAmountPeriod, (item) => item.dueDate);
  const paymentModePayments = filterRecordsByLatestPeriod(data.payments, paymentModePeriod, (item) => item.paymentDate);

  const feeStatusCounts = countBy(feeStatusFees.map((item) => item.status || "Unknown"));
  const feeStatusLabels = Object.keys(feeStatusCounts);
  const feeStatusSeries = Object.values(feeStatusCounts);
  const feeTypeTotals = Object.entries(
    feeAmountFees.reduce<Record<string, number>>((totals, item) => {
      totals[item.feeTypeName] = (totals[item.feeTypeName] ?? 0) + item.amount;
      return totals;
    }, {}),
  ).sort(([, firstTotal], [, secondTotal]) => secondTotal - firstTotal);
  const feeTypeSeries = [
    {
      name: "Amount",
      data: feeTypeTotals.map(([, total]) => total),
    },
  ];
  const paymentModeCounts = countBy(paymentModePayments.map((item) => item.mode || "Unknown"));
  const paymentModeLabels = Object.keys(paymentModeCounts);
  const paymentModeSeries = Object.values(paymentModeCounts);
  const totalFeeAmount = feeAmountFees.reduce((sum, item) => sum + item.amount, 0);
  const totalPaidAmount = paymentModePayments.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Fee Type", "feeType"],
          ["Fee", "fee"],
          ["Payment", "payment"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Fee Status"
          footer={`${feeStatusFees.length} fee record${feeStatusFees.length === 1 ? "" : "s"}`}
          headerAction={
            <GraphPeriodToggle
              value={feeStatusPeriod}
              onChange={setFeeStatusPeriod}
            />
          }
        >
          {feeStatusSeries.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(feeStatusLabels, "Fees")}
              series={feeStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No fee status found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Fee Amount By Type"
          footer={`${formatCurrency(totalFeeAmount)} total fees`}
          headerAction={
            <GraphPeriodToggle
              value={feeAmountPeriod}
              onChange={setFeeAmountPeriod}
            />
          }
        >
          {feeTypeTotals.length > 0 ? (
            <Chart
              height={250}
              options={educationBarOptions(
                feeTypeTotals.map(([type]) => type),
                { color: "#8b5cf6", valueFormatter: formatCurrency },
              )}
              series={feeTypeSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No fee amounts found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Payment Modes"
          footer={`${formatCurrency(totalPaidAmount)} collected`}
          headerAction={
            <GraphPeriodToggle
              value={paymentModePeriod}
              onChange={setPaymentModePeriod}
            />
          }
        >
          {paymentModeSeries.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(paymentModeLabels, "Payments", ["#10b981", "#2563eb", "#f59e0b", "#64748b"])}
              series={paymentModeSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No payments found" />
          )}
        </EducationGraphCard>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Fees"
          isLoading={isLoading}
          emptyText="No fees found"
          headers={["Student", "Type", "Amount", "Due", "Status", "Actions"]}
          rows={data.fees.map((item) => [
            item.studentName,
            item.feeTypeName,
            item.amount.toString(),
            item.dueDate,
            item.status,
            feeActions(item, isBusy, onWorkflow),
          ])}
        />
        <SimpleTable
          title="Payments"
          isLoading={isLoading}
          emptyText="No payments found"
          headers={["Fee", "Amount", "Date", "Mode", "Receipt"]}
          rows={data.payments.map((item) => [
            `#${item.feeId}`,
            item.amount.toString(),
            item.paymentDate,
            item.mode,
            item.receiptNo ?? "None",
          ])}
        />
      </div>
    </div>
  );
}

function StaffManagementTab({
  data,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  const qualificationCounts = countBy(
    data.teachers.map((item) => item.qualification || "Unspecified"),
  );
  const qualificationLabels = Object.keys(qualificationCounts);
  const qualificationSeries = Object.values(qualificationCounts);
  const contactCoverageLabels = ["Complete Contact", "Missing Contact"];
  const completeContactCount = data.teachers.filter((item) => Boolean(item.email && item.phone)).length;
  const contactCoverageSeries = [
    completeContactCount,
    Math.max(0, data.teachers.length - completeContactCount),
  ];
  const subjectStatusCounts = countBy(
    data.subjects.map((item) => (item.isActive ? "Active" : "Inactive")),
  );
  const subjectStatusLabels = Object.keys(subjectStatusCounts);
  const subjectStatusSeries = Object.values(subjectStatusCounts);

  return (
    <div className="space-y-4">
      <ActionBar actions={[["Teacher", "teacher"], ["Teacher Subject", "teacherSubject"]]} onOpen={onOpen} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Staff Qualifications"
          footer={`${data.teachers.length} staff member${data.teachers.length === 1 ? "" : "s"}`}
        >
          {qualificationSeries.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(qualificationLabels, "Staff")}
              series={qualificationSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No staff qualifications found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Contact Coverage"
          footer={`${completeContactCount} complete profile${completeContactCount === 1 ? "" : "s"}`}
        >
          {data.teachers.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(contactCoverageLabels, "Profiles", ["#10b981", "#f59e0b"])}
              series={contactCoverageSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No staff contact data found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Subject Status"
          footer={`${data.subjects.length} subject${data.subjects.length === 1 ? "" : "s"}`}
        >
          {subjectStatusSeries.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(subjectStatusLabels, "Subjects", ["#10b981", "#64748b"])}
              series={subjectStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No subject status found" />
          )}
        </EducationGraphCard>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Staff"
          isLoading={isLoading}
          emptyText="No staff found"
          headers={["Teacher", "Employee", "Email", "Phone", "Qualification"]}
          rows={data.teachers.map((item) => [
            item.fullName,
            item.employeeNo,
            item.email ?? "None",
            item.phone ?? "None",
            item.qualification ?? "None",
          ])}
        />
        <SimpleTable
          title="Subjects"
          isLoading={isLoading}
          emptyText="No subjects found"
          headers={["Code", "Subject", "Status"]}
          rows={data.subjects.map((item) => [
            item.code,
            item.name,
            item.isActive ? "Active" : "Inactive",
          ])}
        />
      </div>
    </div>
  );
}

function AssignmentManagementTab({
  data,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  const [assignmentStatusPeriod, setAssignmentStatusPeriod] = useState<GraphPeriod>("daily");
  const [assignmentSubjectPeriod, setAssignmentSubjectPeriod] = useState<GraphPeriod>("daily");
  const [submissionStatusPeriod, setSubmissionStatusPeriod] = useState<GraphPeriod>("daily");
  const statusAssignments = filterRecordsByLatestPeriod(data.assignments, assignmentStatusPeriod, (item) => item.dueDate);
  const subjectAssignments = filterRecordsByLatestPeriod(data.assignments, assignmentSubjectPeriod, (item) => item.dueDate);
  const statusSubmissions = filterRecordsByLatestPeriod(
    data.assignmentSubmissions,
    submissionStatusPeriod,
    (item) => item.submittedAt,
  );

  const assignmentStatusCounts = countBy(statusAssignments.map((item) => item.status || "Unknown"));
  const assignmentStatusLabels = Object.keys(assignmentStatusCounts);
  const assignmentStatusSeries = Object.values(assignmentStatusCounts);
  const assignmentSubjectEntries = sortCountEntries(
    countBy(subjectAssignments.map((item) => item.subjectName || "Unknown")),
  );
  const assignmentSubjectSeries = [
    {
      name: "Assignments",
      data: assignmentSubjectEntries.map(([, count]) => count),
    },
  ];
  const submissionStatusCounts = countBy(
    statusSubmissions.map((item) => item.status || "Unknown"),
  );
  const submissionStatusLabels = Object.keys(submissionStatusCounts);
  const submissionStatusSeries = Object.values(submissionStatusCounts);
  const submittedCount = statusSubmissions.filter((item) => Boolean(item.submittedAt)).length;

  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Assignment", "assignment"],
          ["Submission", "assignmentSubmission"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Assignment Status"
          footer={`${statusAssignments.length} assignment${statusAssignments.length === 1 ? "" : "s"}`}
          headerAction={
            <GraphPeriodToggle
              value={assignmentStatusPeriod}
              onChange={setAssignmentStatusPeriod}
            />
          }
        >
          {assignmentStatusSeries.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(assignmentStatusLabels, "Assignments")}
              series={assignmentStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No assignment status found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Assignments By Subject"
          footer={`${assignmentSubjectEntries.length} subject${assignmentSubjectEntries.length === 1 ? "" : "s"}`}
          headerAction={
            <GraphPeriodToggle
              value={assignmentSubjectPeriod}
              onChange={setAssignmentSubjectPeriod}
            />
          }
        >
          {assignmentSubjectEntries.length > 0 ? (
            <Chart
              height={250}
              options={educationBarOptions(
                assignmentSubjectEntries.map(([subject]) => subject),
                { color: "#8b5cf6", horizontal: true },
              )}
              series={assignmentSubjectSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No assignment subjects found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Submission Status"
          footer={`${submittedCount} submitted record${submittedCount === 1 ? "" : "s"}`}
          headerAction={
            <GraphPeriodToggle
              value={submissionStatusPeriod}
              onChange={setSubmissionStatusPeriod}
            />
          }
        >
          {submissionStatusSeries.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(submissionStatusLabels, "Submissions", ["#10b981", "#2563eb", "#f59e0b", "#ef4444"])}
              series={submissionStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No submission status found" />
          )}
        </EducationGraphCard>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Assignments"
          isLoading={isLoading}
          emptyText="No assignments found"
          headers={["Assignment", "Class", "Subject", "Teacher", "Due", "Marks", "Submissions", "Status"]}
          rows={data.assignments.map((item) => [
            (
              <span className="block min-w-0">
                <span className="block truncate font-medium text-gray-900 dark:text-dark-50">
                  {item.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-300">
                  {item.assignmentNo}
                </span>
              </span>
            ),
            item.sectionName ? `${item.className} / ${item.sectionName}` : item.className,
            item.subjectName,
            item.teacherName ?? "Unassigned",
            formatDate(item.dueDate),
            item.totalMarks.toString(),
            item.submissionCount.toString(),
            item.status,
          ])}
        />
        <SimpleTable
          title="Assignment Submissions"
          isLoading={isLoading}
          emptyText="No assignment submissions found"
          headers={["Assignment", "Student", "Submitted", "Marks", "Status", "Feedback"]}
          rows={data.assignmentSubmissions.map((item) => [
            item.assignmentTitle,
            item.studentName,
            item.submittedAt ? formatDateTime(item.submittedAt) : "Not submitted",
            item.obtainedMarks == null ? "None" : item.obtainedMarks.toString(),
            item.status,
            item.feedback ?? "None",
          ])}
        />
      </div>
    </div>
  );
}

function countBy(values: string[]) {
  return values.reduce<Record<string, number>>((counts, value) => {
    counts[value] = (counts[value] ?? 0) + 1;
    return counts;
  }, {});
}

function sortCountEntries(counts: Record<string, number>, limit = 6) {
  return Object.entries(counts)
    .sort(([, firstCount], [, secondCount]) => secondCount - firstCount)
    .slice(0, limit);
}

function educationDonutOptions(labels: string[], totalLabel: string, colors = ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#64748b"]): ApexOptions {
  return {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors,
    dataLabels: { enabled: false },
    labels,
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "bottom",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: totalLabel,
            },
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
      width: 2,
    },
  };
}

function educationBarOptions(
  categories: string[],
  {
    color = "#2563eb",
    horizontal = false,
    valueFormatter,
  }: {
    color?: string;
    horizontal?: boolean;
    valueFormatter?: (value: number) => string;
  } = {},
): ApexOptions {
  const axisLabelStyle = { colors: "#64748b", fontSize: "12px" };

  return {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: [color],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        horizontal,
        ...(horizontal ? { barHeight: "48%" } : { columnWidth: "42%" }),
      },
    },
    ...(valueFormatter
      ? {
          tooltip: {
            y: {
              formatter: (value: number) => valueFormatter(Number(value)),
            },
          },
        }
      : {}),
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories,
      labels: {
        style: axisLabelStyle,
      },
    },
    yaxis: {
      labels: {
        ...(valueFormatter
          ? { formatter: (value: number) => valueFormatter(Number(value)) }
          : {}),
        style: axisLabelStyle,
      },
    },
  };
}

type GraphPeriod = "daily" | "monthly" | "yearly";

const graphPeriods: Array<{ label: string; value: GraphPeriod }> = [
  { label: "Daily", value: "daily" },
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" },
];

function normalizeGraphDate(value: string | undefined | null) {
  return (value ?? "").split("T")[0];
}

function getGraphPeriodKey(value: string | undefined | null, period: GraphPeriod) {
  const date = normalizeGraphDate(value);
  if (!date) {
    return "";
  }

  if (period === "yearly") {
    return date.slice(0, 4);
  }

  if (period === "monthly") {
    return date.slice(0, 7);
  }

  return date;
}

function getGraphPeriodLabel(key: string, period: GraphPeriod) {
  if (!key) {
    return "None";
  }

  if (period === "yearly") {
    return key;
  }

  if (period === "monthly") {
    const [year, month] = key.split("-").map(Number);
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      year: "numeric",
    }).format(new Date(year, month - 1, 1));
  }

  return formatDate(key);
}

function getGraphPeriodSortValue(key: string, period: GraphPeriod) {
  const dateValue =
    period === "yearly"
      ? `${key}-01-01T00:00:00`
      : period === "monthly"
        ? `${key}-01T00:00:00`
        : `${key}T00:00:00`;
  const timestamp = new Date(dateValue).getTime();

  if (Number.isNaN(timestamp)) {
    return 0;
  }

  return timestamp;
}

function filterRecordsByLatestPeriod<T>(
  records: readonly T[],
  period: GraphPeriod,
  getDate: (record: T) => string | undefined | null,
) {
  const latestKey = records.reduce((latest, item) => {
    const key = getGraphPeriodKey(getDate(item), period);
    return key > latest ? key : latest;
  }, "");

  if (!latestKey) {
    return [];
  }

  return records.filter((item) => getGraphPeriodKey(getDate(item), period) === latestKey);
}

function summarizeRecordsByPeriod<T>(
  records: readonly T[],
  period: GraphPeriod,
  getDate: (record: T) => string | undefined | null,
) {
  return Object.entries(
    records.reduce<Record<string, number>>((counts, item) => {
      const key = getGraphPeriodKey(getDate(item), period);
      if (key) {
        counts[key] = (counts[key] ?? 0) + 1;
      }
      return counts;
    }, {}),
  ).sort(
    ([firstKey], [secondKey]) =>
      getGraphPeriodSortValue(firstKey, period) - getGraphPeriodSortValue(secondKey, period),
  );
}

function GraphPeriodToggle({
  value,
  onChange,
}: {
  value: GraphPeriod;
  onChange: (value: GraphPeriod) => void;
}) {
  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-gray-200 bg-white text-sm font-medium shadow-xs dark:border-dark-500 dark:bg-dark-700">
      {graphPeriods.map((option) => {
        const isActive = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            className={[
              "h-9 px-3 transition-colors",
              isActive
                ? "bg-gray-100 text-gray-900 dark:bg-dark-500 dark:text-dark-50"
                : "text-gray-600 hover:bg-gray-50 dark:text-dark-200 dark:hover:bg-dark-600",
            ].join(" ")}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function EducationGraphCard({
  title,
  subtitle,
  footer,
  headerAction,
  children,
}: {
  title: string;
  subtitle?: string;
  footer: string;
  headerAction?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="overflow-hidden p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-gray-900 dark:text-dark-50">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-gray-500 dark:text-dark-300">
              {subtitle}
            </p>
          )}
        </div>
        <div className="shrink-0">
          {headerAction ?? (
            <Badge color="info" variant="soft" className="rounded-full">
              Graph
            </Badge>
          )}
        </div>
      </div>
      <div className="mt-4">{children}</div>
      <p className="mt-3 text-xs font-medium text-gray-500 dark:text-dark-300">
        {footer}
      </p>
    </Card>
  );
}

function GraphEmptyState({ text }: { text: string }) {
  return (
    <div className="flex h-60 items-center justify-center rounded-lg bg-gray-50 text-sm text-gray-500 dark:bg-dark-600 dark:text-dark-300">
      {text}
    </div>
  );
}

function ProcurementManagementTab({
  data,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  const [requestStatusPeriod, setRequestStatusPeriod] = useState<GraphPeriod>("daily");
  const [spendPeriod, setSpendPeriod] = useState<GraphPeriod>("daily");
  const [vendorWorkloadPeriod, setVendorWorkloadPeriod] = useState<GraphPeriod>("daily");
  const statusRequests = filterRecordsByLatestPeriod(
    data.procurementRequests,
    requestStatusPeriod,
    (item) => item.requestedDate,
  );
  const spendRequests = filterRecordsByLatestPeriod(data.procurementRequests, spendPeriod, (item) => item.requestedDate);
  const spendOrders = filterRecordsByLatestPeriod(data.purchaseOrders, spendPeriod, (item) => item.orderDate);
  const spendOrderIds = new Set(spendOrders.map((item) => item.id));
  const spendItems = data.purchaseOrderItems.filter((item) => spendOrderIds.has(item.purchaseOrderId));
  const vendorRequests = filterRecordsByLatestPeriod(
    data.procurementRequests,
    vendorWorkloadPeriod,
    (item) => item.requestedDate,
  );
  const vendorOrders = filterRecordsByLatestPeriod(data.purchaseOrders, vendorWorkloadPeriod, (item) => item.orderDate);

  const requestStatusCounts = countBy(statusRequests.map((item) => item.status || "Unknown"));
  const requestStatusLabels = Object.keys(requestStatusCounts);
  const requestStatusSeries = Object.values(requestStatusCounts);
  const requestStatusOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"],
    dataLabels: { enabled: false },
    labels: requestStatusLabels,
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "bottom",
    },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            total: {
              show: true,
              label: "Requests",
            },
          },
        },
      },
    },
    stroke: {
      colors: ["#ffffff"],
      width: 2,
    },
  };
  const totalEstimated = spendRequests.reduce((sum, item) => sum + item.estimatedCost, 0);
  const totalOrdered = spendOrders.reduce((sum, item) => sum + item.totalAmount, 0);
  const totalLineItems = spendItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const spendSeries = [
    {
      name: "Amount",
      data: [totalEstimated, totalOrdered, totalLineItems],
    },
  ];
  const spendOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e5e7eb",
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "44%",
      },
    },
    tooltip: {
      y: {
        formatter: (value) => formatCurrency(Number(value)),
      },
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories: ["Estimated", "Ordered", "Line Items"],
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        formatter: (value) => formatCurrency(Number(value)),
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };
  const vendorWorkload = data.procurementVendors.map((vendor) => {
    const requestCount = vendorRequests.filter((request) => request.vendorId === vendor.id).length;
    const orderCount = vendorOrders.filter((order) => order.vendorId === vendor.id).length;
    return {
      label: vendor.name,
      total: requestCount + orderCount,
    };
  }).filter((item) => item.total > 0);
  const vendorWorkloadSeries = [
    {
      name: "Records",
      data: vendorWorkload.map((item) => item.total),
    },
  ];
  const vendorWorkloadOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#10b981"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e5e7eb",
      strokeDashArray: 4,
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        horizontal: true,
      },
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories: vendorWorkload.map((item) => item.label),
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };

  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Vendor", "procurementVendor"],
          ["Request", "procurementRequest"],
          ["Purchase Order", "purchaseOrder"],
          ["Order Item", "purchaseOrderItem"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Request Status"
          subtitle="Open, approved, and completed requests"
          footer={`${statusRequests.length} total request${statusRequests.length === 1 ? "" : "s"}`}
          headerAction={
            <GraphPeriodToggle
              value={requestStatusPeriod}
              onChange={setRequestStatusPeriod}
            />
          }
        >
          {requestStatusSeries.length > 0 ? (
            <Chart
              height={250}
              options={requestStatusOptions}
              series={requestStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No procurement requests found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Procurement Spend"
          subtitle="Estimated requests against committed orders"
          footer={`${formatCurrency(totalOrdered)} ordered`}
          headerAction={
            <GraphPeriodToggle
              value={spendPeriod}
              onChange={setSpendPeriod}
            />
          }
        >
          {totalEstimated > 0 || totalOrdered > 0 || totalLineItems > 0 ? (
            <Chart
              height={250}
              options={spendOptions}
              series={spendSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No spend data found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Vendor Workload"
          subtitle="Requests and orders linked to vendors"
          footer={`${vendorWorkload.length} active vendor record${vendorWorkload.length === 1 ? "" : "s"}`}
          headerAction={
            <GraphPeriodToggle
              value={vendorWorkloadPeriod}
              onChange={setVendorWorkloadPeriod}
            />
          }
        >
          {vendorWorkload.length > 0 ? (
            <Chart
              height={250}
              options={vendorWorkloadOptions}
              series={vendorWorkloadSeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No vendor workload found" />
          )}
        </EducationGraphCard>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Vendors"
          isLoading={isLoading}
          emptyText="No procurement vendors found"
          headers={["Vendor", "Contact", "Email", "Phone", "Status"]}
          rows={data.procurementVendors.map((item) => [
            item.name,
            item.contactPerson ?? "None",
            item.email ?? "None",
            item.phone ?? "None",
            item.status,
          ])}
        />
        <SimpleTable
          title="Procurement Requests"
          isLoading={isLoading}
          emptyText="No procurement requests found"
          headers={["Request", "Requested By", "Vendor", "Category", "Needed", "Estimate", "Status"]}
          rows={data.procurementRequests.map((item) => [
            (
              <span className="block min-w-0">
                <span className="block truncate font-medium text-gray-900 dark:text-dark-50">
                  {item.title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-300">
                  {item.requestNumber} - {item.priority}
                </span>
              </span>
            ),
            item.requestedBy,
            item.vendorName ?? "None",
            item.assetCategoryName ?? item.assetName ?? "General",
            item.requiredByDate ? formatDate(item.requiredByDate) : "None",
            formatCurrency(item.estimatedCost),
            item.status,
          ])}
        />
        <SimpleTable
          title="Purchase Orders"
          isLoading={isLoading}
          emptyText="No purchase orders found"
          headers={["Order", "Request", "Vendor", "Order Date", "Delivery", "Total", "Items", "Status"]}
          rows={data.purchaseOrders.map((item) => [
            item.orderNumber,
            item.procurementRequestTitle,
            item.vendorName,
            formatDate(item.orderDate),
            item.expectedDeliveryDate ? formatDate(item.expectedDeliveryDate) : "None",
            formatCurrency(item.totalAmount),
            item.itemCount.toString(),
            item.status,
          ])}
        />
        <SimpleTable
          title="Purchase Order Items"
          isLoading={isLoading}
          emptyText="No purchase order items found"
          headers={["Order", "Item", "Quantity", "Unit Cost", "Line Total"]}
          rows={data.purchaseOrderItems.map((item) => [
            item.purchaseOrderNumber,
            item.itemName,
            item.quantity.toString(),
            formatCurrency(item.unitCost),
            formatCurrency(item.lineTotal),
          ])}
        />
      </div>
    </div>
  );
}

function AssetManagementTab({
  data,
  isLoading,
  isBusy,
  onOpen,
  onWorkflow,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  isBusy: boolean;
  onOpen: (kind: DialogKind, overrides?: FormState) => void;
  onWorkflow: WorkflowRunner;
}) {
  const { user } = useAuthContext();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [condition, setCondition] = useState("All");
  const [location, setLocation] = useState("All");
  const [selectedAssetId, setSelectedAssetId] = useState<number | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  const canWriteAssets = hasPermission(user, PERMISSIONS.assetsWrite);
  const assets = data.assets ?? [];
  const assetCategories = data.assetCategories ?? [];
  const assetLocations = data.assetLocations ?? [];
  const assetAssignments = data.assetAssignments ?? [];
  const assetMaintenanceRecords = data.assetMaintenanceRecords ?? [];
  const assetDocuments = data.assetDocuments ?? [];
  const categories = uniqueOptions(assets.map((asset) => asset.category));
  const statuses = uniqueOptions(assets.map((asset) => asset.status));
  const conditions = uniqueOptions(assets.map((asset) => asset.condition));
  const locations = uniqueOptions(assets.map((asset) => asset.location));
  const filteredAssets = assets.filter((asset) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      [
        asset.name,
        asset.assetCode,
        asset.category,
        asset.location,
        asset.assignedTo,
        asset.status,
        asset.condition,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query));

    return (
      matchesSearch &&
      (category === "All" || asset.category === category) &&
      (status === "All" || asset.status === status) &&
      (condition === "All" || asset.condition === condition) &&
      (location === "All" || asset.location === location)
    );
  });
  const selectedAsset = assets.find((asset) => asset.id === selectedAssetId) ?? null;
  const assignedAssets = assets.filter((asset) => asset.assignedTo || asset.status === "Assigned" || asset.status === "In Use").length;
  const availableAssets = assets.filter((asset) => asset.status === "Available").length;
  const maintenanceAssets = assets.filter((asset) => asset.status === "Maintenance" || asset.status === "Under Maintenance").length;
  const damagedAssets = assets.filter((asset) => asset.status === "Damaged / Lost" || asset.condition === "Needs Repair").length;
  const warrantyExpiring = assets.filter((asset) => isDateWithinDays(asset.warrantyExpiry, 45)).length;
  const maintenanceDue = assets.filter((asset) => isDateWithinDays(asset.nextMaintenanceDate, 30)).length;
  const assetValue = assets.reduce((total, asset) => total + asset.currentValue, 0);
  const isExportDisabled = isLoading || filteredAssets.length === 0;

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleImportFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    void onWorkflow(async () => {
      const rows = parseAssetCsv(await file.text());
      if (rows.length === 0) {
        throw new Error("The import file does not contain asset rows.");
      }

      for (const payload of rows) {
        await createAsset(payload);
      }
    });
  };

  const handleExport = () => {
    exportAssetsCsv(filteredAssets);
  };

  const handlePrintQrCodes = () => {
    void printAssetQrCodes(filteredAssets).catch((printError) => {
      window.alert(getApiErrorMessage(printError));
    });
  };

  const openAssetWorkflow = (kind: Extract<DialogKind, "assetAssignment" | "assetMaintenance" | "assetDocument">, asset: AssetDto) => {
    setSelectedAssetId(null);
    onOpen(kind, { assetId: asset.id.toString() });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AssetMetricCard label="Total Assets" value={assets.length.toString()} icon={CubeIcon} tone="primary" />
        <AssetMetricCard label="Assigned Assets" value={assignedAssets.toString()} icon={UsersIcon} tone="primary" />
        <AssetMetricCard label="Available Assets" value={availableAssets.toString()} icon={CheckCircleIcon} tone="success" />
        <AssetMetricCard label="Under Maintenance" value={maintenanceAssets.toString()} icon={WrenchScrewdriverIcon} tone="warning" />
        <AssetMetricCard label="Damaged / Lost" value={damagedAssets.toString()} icon={ExclamationTriangleIcon} tone="error" />
        <AssetMetricCard label="Asset Value" value={formatCurrency(assetValue)} icon={BanknotesIcon} tone="secondary" />
        <AssetMetricCard label="Warranty Expiring Soon" value={warrantyExpiring.toString()} icon={CalendarDaysIcon} tone="warning" />
        <AssetMetricCard label="Maintenance Due" value={maintenanceDue.toString()} icon={CalendarDaysIcon} tone="info" />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white px-4 py-4 shadow-xs dark:border-dark-500 dark:bg-dark-700">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(14rem,18rem)_1fr] xl:items-center">
          <div className="border-b border-gray-200 pb-3 xl:border-b-0 xl:border-r xl:pb-0 xl:pr-4 dark:border-dark-500">
            <p className="text-xs font-semibold uppercase text-primary-600 dark:text-primary-400">
              Asset tools
            </p>
            <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-dark-300">
              Track school assets, assignments, maintenance, and asset value.
            </p>
          </div>
          <div>
            {canWriteAssets && (
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3 2xl:grid-cols-6">
                <Button
                  type="button"
                  color="primary"
                  className="h-10 justify-center gap-2 rounded-lg px-3"
                  onClick={() => onOpen("asset")}
                >
                  <PlusIcon className="size-4" />
                  <span>Add Asset</span>
                </Button>
                {([
                  ["Category", "assetCategory"],
                  ["Location", "assetLocation"],
                  ["Assignment", "assetAssignment"],
                  ["Maintenance", "assetMaintenance"],
                  ["Document", "assetDocument"],
                ] as [string, DialogKind][]).map(([label, kind]) => (
                  <Button
                    key={kind}
                    type="button"
                    variant="outlined"
                    className="h-10 justify-center gap-2 rounded-lg px-3"
                    onClick={() => onOpen(kind)}
                  >
                    <PlusIcon className="size-4" />
                    <span>{label}</span>
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-gray-200 px-4 py-4 dark:border-dark-500">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-5 text-sm font-medium">
              <span className="border-b-2 border-primary-600 pb-2 text-primary-600 dark:text-primary-400">All Assets</span>
              <span className="pb-2 text-gray-500 dark:text-dark-300">Assigned</span>
              <span className="pb-2 text-gray-500 dark:text-dark-300">Available</span>
              <span className="pb-2 text-gray-500 dark:text-dark-300">Maintenance</span>
              <span className="pb-2 text-gray-500 dark:text-dark-300">Damaged / Lost</span>
              <span className="pb-2 text-gray-500 dark:text-dark-300">Reports</span>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              {canWriteAssets && (
                <>
                  <input
                    ref={importInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={handleImportFile}
                  />
                  <Button
                    type="button"
                    variant="outlined"
                    className="h-9 gap-2 rounded-lg px-3"
                    disabled={isBusy}
                    onClick={handleImportClick}
                  >
                    <ArrowDownTrayIcon className="size-4" />
                    <span>Import</span>
                  </Button>
                </>
              )}
              <Button
                type="button"
                variant="outlined"
                className="h-9 gap-2 rounded-lg px-3"
                disabled={isExportDisabled}
                onClick={handleExport}
              >
                <ArrowDownTrayIcon className="size-4 rotate-180" />
                <span>Export</span>
              </Button>
              <Button
                type="button"
                variant="outlined"
                className="h-9 gap-2 rounded-lg px-3"
                disabled={isExportDisabled}
                onClick={handlePrintQrCodes}
              >
                <QrCodeIcon className="size-4" />
                <span>Print QR Codes</span>
              </Button>
              <Button type="button" variant="outlined" className="h-9 gap-2 rounded-lg px-3">
                <FunnelIcon className="size-4" />
                <span>Filters</span>
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
            <Input
              placeholder="Search assets..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Select
              data={[{ value: "All", label: "Category" }, ...categories]}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            />
            <Select
              data={[{ value: "All", label: "Status" }, ...statuses]}
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            />
            <Select
              data={[{ value: "All", label: "Condition" }, ...conditions]}
              value={condition}
              onChange={(event) => setCondition(event.target.value)}
            />
            <Select
              data={[{ value: "All", label: "Location" }, ...locations]}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-100 text-xs text-gray-600 uppercase dark:bg-dark-700 dark:text-dark-200">
              <tr>
                {["Asset Name", "Code", "QR Code", "Category", "Location", "Assigned To", "Status", "Condition", "Purchase Date", "Value", "Actions"].map((header) => (
                  <th key={header} className="px-4 py-3 font-medium">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-dark-500">
              {filteredAssets.map((asset) => (
                <tr
                  key={asset.id}
                  role="button"
                  tabIndex={0}
                  className="cursor-pointer bg-white transition-colors hover:bg-primary-50/50 focus:bg-primary-50/60 focus:outline-hidden dark:bg-dark-700 dark:hover:bg-dark-600/70 dark:focus:bg-dark-600"
                  onClick={() => setSelectedAssetId(asset.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedAssetId(asset.id);
                    }
                  }}
                >
                  <td className="min-w-44 px-4 py-3 text-sm">
                    <span className="block font-medium text-gray-900 dark:text-dark-50">{asset.name}</span>
                    <span className="mt-0.5 block text-xs text-gray-500 dark:text-dark-300">
                      {[asset.brand, asset.model].filter(Boolean).join(" ") || asset.serialNumber || "Asset record"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100">{asset.assetCode}</td>
                  <td className="px-4 py-3 text-sm">
                    <AssetQrCode asset={asset} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100">{asset.category}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100">{asset.location}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100">{asset.assignedTo ?? "-"}</td>
                  <td className="px-4 py-3 text-sm">{assetStatusBadge(asset.status)}</td>
                  <td className="px-4 py-3 text-sm">{assetConditionBadge(asset.condition)}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100">{formatDate(asset.purchaseDate)}</td>
                  <td className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100">{formatCurrency(asset.currentValue)}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="flex items-center gap-1.5">
                      <AssetTableActionButton
                        title="View details"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedAssetId(asset.id);
                        }}
                      >
                        <CubeIcon className="size-4" />
                      </AssetTableActionButton>
                      {canWriteAssets && (
                        <>
                          <AssetTableActionButton
                            title="Assign asset"
                            onClick={(event) => {
                              event.stopPropagation();
                              onOpen("assetAssignment", { assetId: asset.id.toString() });
                            }}
                          >
                            <UsersIcon className="size-4" />
                          </AssetTableActionButton>
                          <AssetTableActionButton
                            title="Maintenance request"
                            onClick={(event) => {
                              event.stopPropagation();
                              onOpen("assetMaintenance", { assetId: asset.id.toString(), issueTitle: `${asset.name} maintenance request` });
                            }}
                          >
                            <WrenchScrewdriverIcon className="size-4" />
                          </AssetTableActionButton>
                        </>
                      )}
                      <AssetTableActionButton
                        title="Print QR code"
                        onClick={(event) => {
                          event.stopPropagation();
                          void printAssetQrCodes([asset]).catch((printError) => {
                            window.alert(getApiErrorMessage(printError));
                          });
                        }}
                      >
                        <PrinterIcon className="size-4" />
                      </AssetTableActionButton>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && filteredAssets.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-4 py-8 text-center text-sm text-gray-500 dark:text-dark-300">
                    No assets found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Asset Categories"
          isLoading={isLoading}
          emptyText="No asset categories found"
          headers={["Name", "Depreciation", "Maintenance Cycle", "Description"]}
          rows={assetCategories.map((item) => [
            item.name,
            `${item.depreciationRate}%`,
            `${item.maintenanceCycle} days`,
            item.description ?? "None",
          ])}
        />
        <SimpleTable
          title="Asset Locations"
          isLoading={isLoading}
          emptyText="No asset locations found"
          headers={["Location", "Type", "Building", "Room", "Responsible"]}
          rows={assetLocations.map((item) => [
            item.name,
            item.locationType,
            item.building ?? "None",
            item.roomNumber ?? item.floor ?? "None",
            item.responsiblePersonName ?? item.responsiblePerson ?? "None",
          ])}
        />
        <SimpleTable
          title="Asset Assignments"
          isLoading={isLoading}
          emptyText="No asset assignments found"
          headers={["Asset", "Assigned To", "Type", "Location", "Assigned", "Returned"]}
          rows={assetAssignments.map((item) => [
            `${item.assetCode} - ${item.assetName}`,
            item.assignedTo,
            item.assignedToType,
            item.locationName ?? "None",
            formatDateTime(item.assignedAt),
            item.returnedAt ? formatDateTime(item.returnedAt) : "Active",
          ])}
        />
        <SimpleTable
          title="Asset Maintenance"
          isLoading={isLoading}
          emptyText="No asset maintenance records found"
          headers={["Asset", "Issue", "Priority", "Status", "Reported", "Cost"]}
          rows={assetMaintenanceRecords.map((item) => [
            `${item.assetCode} - ${item.assetName}`,
            item.issueTitle,
            item.priority,
            item.status,
            formatDateTime(item.reportedAt),
            item.actualCost == null ? "None" : formatCurrency(item.actualCost),
          ])}
        />
        <SimpleTable
          title="Asset Documents"
          isLoading={isLoading}
          emptyText="No asset documents found"
          headers={["Asset", "Type", "File", "Uploaded By", "Uploaded"]}
          rows={assetDocuments.map((item) => [
            `${item.assetCode} - ${item.assetName}`,
            item.documentType,
            item.fileUrl ? (
              <a
                href={item.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-primary-600 hover:underline dark:text-primary-400"
              >
                {item.fileName}
              </a>
            ) : (
              item.fileName
            ),
            item.uploadedBy ?? "None",
            formatDateTime(item.uploadedAt),
          ])}
        />
      </div>

      <AssetDetailsDialog
        asset={selectedAsset}
        assignments={assetAssignments}
        maintenanceRecords={assetMaintenanceRecords}
        documents={assetDocuments}
        canWrite={canWriteAssets}
        onClose={() => setSelectedAssetId(null)}
        onWorkflow={openAssetWorkflow}
      />
    </div>
  );
}

function AssetDetailsDialog({
  asset,
  assignments,
  maintenanceRecords,
  documents,
  canWrite,
  onClose,
  onWorkflow,
}: {
  asset: AssetDto | null;
  assignments: AssetAssignmentDto[];
  maintenanceRecords: AssetMaintenanceDto[];
  documents: AssetDocumentDto[];
  canWrite: boolean;
  onClose: () => void;
  onWorkflow: (kind: Extract<DialogKind, "assetAssignment" | "assetMaintenance" | "assetDocument">, asset: AssetDto) => void;
}) {
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    setActiveTab("overview");
  }, [asset?.id]);

  if (!asset) {
    return null;
  }

  const assetAssignments = assignments.filter((item) => item.assetId === asset.id);
  const assetMaintenance = maintenanceRecords.filter((item) => item.assetId === asset.id);
  const assetDocuments = documents.filter((item) => item.assetId === asset.id);
  const latestAssignment = assetAssignments
    .slice()
    .sort((left, right) => new Date(right.assignedAt).getTime() - new Date(left.assignedAt).getTime())[0];
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "assignments", label: "Assignment History" },
    { id: "maintenance", label: "Maintenance History" },
    { id: "documents", label: "Documents" },
    { id: "audit", label: "Audit Log" },
  ];

  return (
    <Transition appear show={true} as={Fragment}>
      <Dialog as="div" className="relative z-100" onClose={onClose}>
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-900/45 backdrop-blur-xs dark:bg-black/60" />
        </TransitionChild>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <TransitionChild
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 translate-y-4"
              enterTo="opacity-100 translate-y-0"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-4"
            >
              <DialogPanel className="w-full max-w-5xl rounded-lg bg-white p-5 shadow-xl dark:bg-dark-700">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm text-primary-600 dark:text-primary-400">Asset Details</p>
                    <h2 className="mt-1 text-lg font-semibold text-gray-900 dark:text-dark-50">
                      {asset.name}
                    </h2>
                  </div>
                  <Button
                    type="button"
                    isIcon
                    variant="flat"
                    className="size-8 rounded-lg"
                    onClick={onClose}
                  >
                    <XMarkIcon className="size-5" />
                  </Button>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
                  <div className="rounded-lg border border-gray-200 p-4 dark:border-dark-500">
                    <div className="flex flex-col gap-4 sm:flex-row">
                      <div className="flex h-28 w-36 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-300">
                        <CubeIcon className="size-14" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="text-base font-semibold text-gray-900 dark:text-dark-50">{asset.name}</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-dark-300">{asset.brand ?? "No brand"} {asset.model ?? ""}</p>
                          </div>
                          {assetStatusBadge(asset.status)}
                        </div>
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <AssetDetailField label="Asset Code" value={asset.assetCode} />
                          <AssetDetailField label="Category" value={asset.category} />
                          <AssetDetailField label="Status" value={asset.status} />
                          <AssetDetailField label="Condition" value={asset.condition} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-lg border border-gray-200 p-4 text-center dark:border-dark-500">
                    <p className="text-sm font-medium text-gray-900 dark:text-dark-50">QR Code</p>
                    <div className="mt-3 flex justify-center">
                      <AssetQrCode asset={asset} size="lg" />
                    </div>
                    <Button
                      type="button"
                      variant="outlined"
                      className="mt-3 h-9 gap-2 rounded-lg px-3"
                      onClick={() => {
                        void printAssetQrCodes([asset]).catch((printError) => {
                          window.alert(getApiErrorMessage(printError));
                        });
                      }}
                    >
                      <PrinterIcon className="size-4" />
                      <span>Print QR Code</span>
                    </Button>
                  </div>
                </div>

                <div className="mt-5 border-b border-gray-200 dark:border-dark-500">
                  <div className="flex gap-6 overflow-x-auto text-sm font-medium">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        className={`border-b-2 px-1 pb-3 ${
                          activeTab === tab.id
                            ? "border-primary-600 text-primary-600 dark:text-primary-400"
                            : "border-transparent text-gray-500 hover:text-gray-800 dark:text-dark-300 dark:hover:text-dark-100"
                        }`}
                        onClick={() => setActiveTab(tab.id)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
                  <div className="min-h-72 rounded-lg border border-gray-200 p-4 dark:border-dark-500">
                    {activeTab === "overview" && (
                      <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                        <AssetDetailField label="Brand" value={asset.brand ?? "None"} />
                        <AssetDetailField label="Model" value={asset.model ?? "None"} />
                        <AssetDetailField label="Serial Number" value={asset.serialNumber ?? "None"} />
                        <AssetDetailField label="Purchase Date" value={formatDate(asset.purchaseDate)} />
                        <AssetDetailField label="Purchase Cost" value={formatCurrency(asset.purchaseCost)} />
                        <AssetDetailField label="Current Value" value={formatCurrency(asset.currentValue)} />
                        <AssetDetailField label="Supplier" value={asset.supplier ?? "None"} />
                        <AssetDetailField label="Location" value={asset.location} />
                        <AssetDetailField label="Assigned To" value={latestAssignment?.assignedTo ?? asset.assignedTo ?? "Not assigned"} />
                        <AssetDetailField label="Warranty Expiry" value={asset.warrantyExpiry ? formatDate(asset.warrantyExpiry) : "None"} />
                        <AssetDetailField label="Next Maintenance" value={asset.nextMaintenanceDate ? formatDate(asset.nextMaintenanceDate) : "None"} />
                        <div className="sm:col-span-2">
                          <AssetDetailField label="Description" value={asset.notes ?? "No notes recorded."} />
                        </div>
                      </div>
                    )}

                    {activeTab === "assignments" && (
                      <AssetDetailRows
                        emptyText="No assignment history found"
                        headers={["Assigned To", "Type", "Location", "Assigned", "Returned"]}
                        rows={assetAssignments.map((item) => [
                          item.assignedTo,
                          item.assignedToType,
                          item.locationName ?? "None",
                          formatDateTime(item.assignedAt),
                          item.returnedAt ? formatDateTime(item.returnedAt) : "Active",
                        ])}
                      />
                    )}

                    {activeTab === "maintenance" && (
                      <AssetDetailRows
                        emptyText="No maintenance history found"
                        headers={["Issue", "Priority", "Status", "Reported", "Cost"]}
                        rows={assetMaintenance.map((item) => [
                          item.issueTitle,
                          item.priority,
                          item.status,
                          formatDateTime(item.reportedAt),
                          item.actualCost == null ? "None" : formatCurrency(item.actualCost),
                        ])}
                      />
                    )}

                    {activeTab === "documents" && (
                      <AssetDetailRows
                        emptyText="No documents found"
                        headers={["Type", "File", "Uploaded By", "Uploaded"]}
                        rows={assetDocuments.map((item) => [
                          item.documentType,
                          item.fileUrl ? (
                            <a
                              href={item.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-medium text-primary-600 hover:underline dark:text-primary-400"
                            >
                              {item.fileName}
                            </a>
                          ) : (
                            item.fileName
                          ),
                          item.uploadedBy ?? "None",
                          formatDateTime(item.uploadedAt),
                        ])}
                      />
                    )}

                    {activeTab === "audit" && (
                      <div className="space-y-3 text-sm">
                        <AssetAuditItem label="Asset created" value={`${asset.assetCode} was added to the asset register.`} />
                        <AssetAuditItem label="Current status" value={`${asset.status} / ${asset.condition}`} />
                        <AssetAuditItem label="Assignment records" value={`${assetAssignments.length} linked assignment record(s).`} />
                        <AssetAuditItem label="Maintenance records" value={`${assetMaintenance.length} linked maintenance record(s).`} />
                        <AssetAuditItem label="Documents" value={`${assetDocuments.length} linked document record(s).`} />
                      </div>
                    )}
                  </div>

                  <div className="rounded-lg border border-gray-200 p-4 dark:border-dark-500">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-dark-50">Quick Actions</h3>
                    <div className="mt-4 space-y-2">
                      {canWrite && (
                        <>
                          <Button
                            type="button"
                            color="primary"
                            className="h-9 w-full rounded-lg"
                            onClick={() => onWorkflow("assetAssignment", asset)}
                          >
                            Transfer Asset
                          </Button>
                          <Button
                            type="button"
                            variant="outlined"
                            className="h-9 w-full rounded-lg border-warning/50 text-warning hover:bg-warning/10 dark:text-warning-light"
                            onClick={() => onWorkflow("assetMaintenance", asset)}
                          >
                            Maintenance Request
                          </Button>
                          <Button
                            type="button"
                            variant="outlined"
                            className="h-9 w-full rounded-lg border-primary-300 text-primary-600 hover:bg-primary-50 dark:border-primary-500/40 dark:text-primary-300"
                            onClick={() => onWorkflow("assetDocument", asset)}
                          >
                            Add Document
                          </Button>
                        </>
                      )}
                      <Button
                        type="button"
                        variant="outlined"
                        className="h-9 w-full rounded-lg"
                        onClick={() => {
                          void printAssetQrCodes([asset]).catch((printError) => {
                            window.alert(getApiErrorMessage(printError));
                          });
                        }}
                      >
                        Print QR Code
                      </Button>
                    </div>
                  </div>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}

function AssetQrCode({ asset, size }: { asset: AssetDto; size: "sm" | "lg" }) {
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const sizeClass = size === "sm" ? "size-12" : "size-32";

  useEffect(() => {
    let isCancelled = false;

    void import("qrcode")
      .then((QRCode) =>
        QRCode.toDataURL(getAssetQrPayload(asset), {
          errorCorrectionLevel: "M",
          margin: 1,
          width: size === "sm" ? 72 : 180,
        }),
      )
      .then((url) => {
        if (!isCancelled) {
          setQrCodeUrl(url);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setQrCodeUrl("");
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [asset, size]);

  if (!qrCodeUrl) {
    return (
      <div className={`${sizeClass} flex items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-400 dark:border-dark-500 dark:bg-dark-600 dark:text-dark-300`}>
        <QrCodeIcon className={size === "sm" ? "size-6" : "size-12"} />
      </div>
    );
  }

  return (
    <img
      src={qrCodeUrl}
      alt={`${asset.assetCode} QR code`}
      className={`${sizeClass} rounded-lg border border-gray-200 bg-white p-1 dark:border-dark-500`}
    />
  );
}

function AssetTableActionButton({
  title,
  children,
  onClick,
}: {
  title: string;
  children: ReactNode;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <Button
      type="button"
      variant="outlined"
      className="size-8 rounded-lg px-0"
      title={title}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function AssetDetailField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-500 dark:text-dark-300">{label}</p>
      <div className="mt-1 break-words text-sm font-medium text-gray-900 dark:text-dark-50">{value}</div>
    </div>
  );
}

function AssetDetailRows({
  headers,
  rows,
  emptyText,
}: {
  headers: string[];
  rows: ReactNode[][];
  emptyText: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="flex min-h-48 items-center justify-center rounded-lg border border-dashed border-gray-300 text-sm text-gray-500 dark:border-dark-500 dark:text-dark-300">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-100 text-xs text-gray-600 uppercase dark:bg-dark-600 dark:text-dark-200">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-3 py-2 font-medium">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-dark-500">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-3 py-2 text-gray-700 dark:text-dark-100">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AssetAuditItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-200 px-3 py-2 dark:border-dark-500">
      <p className="font-medium text-gray-900 dark:text-dark-50">{label}</p>
      <p className="mt-1 text-gray-500 dark:text-dark-300">{value}</p>
    </div>
  );
}

function LibraryTab({
  data,
  isLoading,
  isBusy,
  onOpen,
  onWorkflow,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  isBusy: boolean;
  onOpen: (kind: DialogKind) => void;
  onWorkflow: WorkflowRunner;
}) {
  const [loanStatusPeriod, setLoanStatusPeriod] = useState<GraphPeriod>("daily");
  const loanStatusLoans = filterRecordsByLatestPeriod(data.libraryLoans, loanStatusPeriod, (item) => item.issueDate);
  const bookStatusCounts = countBy(data.libraryBooks.map((item) => item.status || "Unknown"));
  const bookStatusLabels = Object.keys(bookStatusCounts);
  const bookStatusSeries = Object.values(bookStatusCounts);
  const loanStatusCounts = countBy(loanStatusLoans.map((item) => item.status || "Unknown"));
  const loanStatusLabels = Object.keys(loanStatusCounts);
  const loanStatusSeries = Object.values(loanStatusCounts);
  const copiesByCategory = Object.entries(
    data.libraryBooks.reduce<Record<string, number>>((totals, item) => {
      const category = item.category || "Uncategorized";
      totals[category] = (totals[category] ?? 0) + item.copiesTotal;
      return totals;
    }, {}),
  ).sort(([, firstTotal], [, secondTotal]) => secondTotal - firstTotal);
  const copiesByCategorySeries = [
    {
      name: "Copies",
      data: copiesByCategory.map(([, total]) => total),
    },
  ];
  const totalCopies = data.libraryBooks.reduce((sum, item) => sum + item.copiesTotal, 0);

  return (
    <div className="space-y-4">
      <ActionBar actions={[["Library Book", "libraryBook"], ["Library Loan", "libraryLoan"]]} onOpen={onOpen} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Book Status"
          footer={`${data.libraryBooks.length} book record${data.libraryBooks.length === 1 ? "" : "s"}`}
        >
          {bookStatusSeries.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(bookStatusLabels, "Books")}
              series={bookStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No book status found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Loan Status"
          footer={`${loanStatusLoans.length} loan record${loanStatusLoans.length === 1 ? "" : "s"}`}
          headerAction={
            <GraphPeriodToggle
              value={loanStatusPeriod}
              onChange={setLoanStatusPeriod}
            />
          }
        >
          {loanStatusSeries.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(loanStatusLabels, "Loans", ["#2563eb", "#10b981", "#f59e0b", "#ef4444"])}
              series={loanStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No loan status found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Copies By Category"
          footer={`${totalCopies} total cop${totalCopies === 1 ? "y" : "ies"}`}
        >
          {copiesByCategory.length > 0 ? (
            <Chart
              height={250}
              options={educationBarOptions(
                copiesByCategory.map(([category]) => category),
                { color: "#10b981", horizontal: true },
              )}
              series={copiesByCategorySeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No library copies found" />
          )}
        </EducationGraphCard>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Library Books"
          isLoading={isLoading}
          emptyText="No library books found"
          headers={["ISBN", "Title", "Author", "Category", "Copies", "Status"]}
          rows={data.libraryBooks.map((item) => [
            item.isbn,
            item.title,
            item.author ?? "None",
            item.category ?? "None",
            `${item.copiesAvailable}/${item.copiesTotal}`,
            item.status,
          ])}
        />
        <SimpleTable
          title="Library Loans"
          isLoading={isLoading}
          emptyText="No library loans found"
          headers={["Book", "Student", "Issue", "Due", "Return", "Status", "Actions"]}
          rows={data.libraryLoans.map((item) => [
            item.bookTitle,
            item.studentName,
            item.issueDate,
            item.dueDate,
            item.returnDate ?? "None",
            item.status,
            libraryLoanActions(item, isBusy, onWorkflow),
          ])}
        />
      </div>
    </div>
  );
}

function TransportTab({
  data,
  isLoading,
  onOpen,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  onOpen: (kind: DialogKind) => void;
}) {
  const routeStatusCounts = countBy(data.transportRoutes.map((item) => item.status || "Unknown"));
  const routeStatusLabels = Object.keys(routeStatusCounts);
  const routeStatusSeries = Object.values(routeStatusCounts);
  const vehicleStatusCounts = countBy(data.transportVehicles.map((item) => item.status || "Unknown"));
  const vehicleStatusLabels = Object.keys(vehicleStatusCounts);
  const vehicleStatusSeries = Object.values(vehicleStatusCounts);
  const routeCapacitySeries = [
    {
      name: "Students",
      data: data.transportRoutes.map((item) => item.assignedStudents),
    },
    {
      name: "Capacity",
      data: data.transportRoutes.map((item) => item.capacity),
    },
  ];
  const routeCapacityOptions: ApexOptions = {
    chart: {
      fontFamily: "inherit",
      parentHeightOffset: 0,
      toolbar: { show: false },
    },
    colors: ["#2563eb", "#10b981"],
    dataLabels: { enabled: false },
    grid: {
      borderColor: "#e2e8f0",
      strokeDashArray: 4,
    },
    legend: {
      fontSize: "12px",
      labels: { colors: "#64748b" },
      position: "top",
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: "48%",
      },
    },
    xaxis: {
      axisBorder: { show: false },
      axisTicks: { show: false },
      categories: data.transportRoutes.map((item) => item.name),
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
    yaxis: {
      labels: {
        style: { colors: "#64748b", fontSize: "12px" },
      },
    },
  };
  const totalRouteCapacity = data.transportRoutes.reduce((sum, item) => sum + item.capacity, 0);
  const totalAssignedStudents = data.transportRoutes.reduce((sum, item) => sum + item.assignedStudents, 0);

  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Transport Route", "transportRoute"],
          ["Student Transport", "studentTransport"],
          ["Driver", "transportDriver"],
          ["Vehicle", "transportVehicle"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <EducationGraphCard
          title="Route Utilization"
          footer={`${totalAssignedStudents}/${totalRouteCapacity} seats assigned`}
        >
          {data.transportRoutes.length > 0 ? (
            <Chart
              height={250}
              options={routeCapacityOptions}
              series={routeCapacitySeries}
              type="bar"
            />
          ) : (
            <GraphEmptyState text="No transport routes found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Route Status"
          footer={`${data.transportRoutes.length} route${data.transportRoutes.length === 1 ? "" : "s"}`}
        >
          {routeStatusSeries.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(routeStatusLabels, "Routes")}
              series={routeStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No route status found" />
          )}
        </EducationGraphCard>

        <EducationGraphCard
          title="Fleet Status"
          footer={`${data.transportVehicles.length} vehicle${data.transportVehicles.length === 1 ? "" : "s"}`}
        >
          {vehicleStatusSeries.length > 0 ? (
            <Chart
              height={250}
              options={educationDonutOptions(vehicleStatusLabels, "Vehicles", ["#10b981", "#2563eb", "#f59e0b", "#ef4444"])}
              series={vehicleStatusSeries}
              type="donut"
            />
          ) : (
            <GraphEmptyState text="No vehicle status found" />
          )}
        </EducationGraphCard>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SimpleTable
          title="Transport Routes"
          isLoading={isLoading}
          emptyText="No transport routes found"
          headers={["Code", "Route", "Vehicle", "Driver", "Capacity", "Students", "Status"]}
          rows={data.transportRoutes.map((item) => [
            item.routeCode,
            item.name,
            item.vehicleNo ?? "None",
            item.driverName ?? "None",
            item.capacity.toString(),
            item.assignedStudents.toString(),
            item.status,
          ])}
        />
        <SimpleTable
          title="Student Transport"
          isLoading={isLoading}
          emptyText="No student transport assignments found"
          headers={["Student", "Route", "Pickup", "Dropoff", "Fee", "Status"]}
          rows={data.transportAssignments.map((item) => [
            item.studentName,
            item.routeName,
            item.pickupPoint,
            item.dropoffPoint ?? "None",
            item.feeAmount.toString(),
            item.status,
          ])}
        />
        <SimpleTable
          title="Drivers"
          isLoading={isLoading}
          emptyText="No drivers found"
          headers={["Driver", "Phone", "License", "Expiry", "Status"]}
          rows={data.transportDrivers.map((item) => [
            item.fullName,
            item.phone ?? "None",
            item.licenseNo ?? "None",
            item.licenseExpiry ?? "None",
            item.status,
          ])}
        />
        <SimpleTable
          title="Vehicles"
          isLoading={isLoading}
          emptyText="No vehicles found"
          headers={["Vehicle", "Plate", "Model", "Capacity", "Status"]}
          rows={data.transportVehicles.map((item) => [
            item.vehicleNo,
            item.plateNo ?? "None",
            item.model ?? "None",
            item.capacity.toString(),
            item.status,
          ])}
        />
      </div>
    </div>
  );
}

function CommunicationTab({
  data,
  isLoading,
  isBusy,
  onOpen,
  onWorkflow,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  isBusy: boolean;
  onOpen: (kind: DialogKind) => void;
  onWorkflow: WorkflowRunner;
}) {
  return (
    <div className="space-y-4">
      <ActionBar
        actions={[
          ["Communication", "communicationMessage"],
        ]}
        onOpen={onOpen}
      />
      <div className="grid grid-cols-1 gap-4">
        <SimpleTable
          title="Communication Messages"
          isLoading={isLoading}
          emptyText="No communication messages found"
          headers={["Channel", "Audience", "Target", "Subject", "Recipients", "Scheduled", "Status", "Actions"]}
          rows={data.communicationMessages.map((item) => [
            item.channel,
            item.audience,
            communicationTarget(item),
            item.subject,
            item.recipientCount.toString(),
            item.scheduledAt.slice(0, 16).replace("T", " "),
            item.status,
            communicationActions(item, isBusy, onWorkflow),
          ])}
        />
      </div>
    </div>
  );
}

function NoticeEventTab({
  data,
  isLoading,
  isBusy,
  onOpen,
  onWorkflow,
}: {
  data: EducationReferenceDataDto;
  isLoading: boolean;
  isBusy: boolean;
  onOpen: (kind: DialogKind) => void;
  onWorkflow: WorkflowRunner;
}) {
  return (
    <div className="space-y-4">
      <ActionBar actions={[["Notice / Event", "noticeEvent"]]} onOpen={onOpen} />
      <SimpleTable
        title="Notices & Events"
        isLoading={isLoading}
        emptyText="No notices or events found"
        headers={["Title", "Category", "Audience", "Target", "Start", "End", "Status", "Actions"]}
        rows={data.noticeEvents.map((item) => [
          item.title,
          item.category,
          item.audience,
          noticeTarget(item),
          item.startDate,
          item.endDate,
          item.status,
          noticeActions(item, isBusy, onWorkflow),
        ])}
      />
    </div>
  );
}

function communicationTarget(item: CommunicationMessageDto) {
  if (item.sectionName) {
    return item.className ? `${item.className} / ${item.sectionName}` : item.sectionName;
  }

  if (item.className) {
    return item.className;
  }

  if (item.transportRouteName) {
    return item.transportRouteName;
  }

  return "All";
}

function noticeTarget(item: NoticeEventDto) {
  if (item.sectionName) {
    return item.className ? `${item.className} / ${item.sectionName}` : item.sectionName;
  }

  return item.className ?? "All";
}

function admissionActions(
  item: AdmissionApplicationDto,
  isBusy: boolean,
  onWorkflow: WorkflowRunner,
) {
  return (
    <div className="flex flex-wrap gap-2">
      <WorkflowButton
        permission={PERMISSIONS.admissionsWrite}
        disabled={isBusy || item.status === "Accepted"}
        onClick={() => onWorkflow(() => updateAdmissionApplicationStatus(item.id, {
          status: "Accepted",
          notes: item.notes,
        }))}
      >
        Accept
      </WorkflowButton>
      <WorkflowButton
        permission={PERMISSIONS.admissionsWrite}
        disabled={isBusy || item.status === "Rejected"}
        onClick={() => onWorkflow(() => updateAdmissionApplicationStatus(item.id, {
          status: "Rejected",
          notes: item.notes,
        }))}
      >
        Reject
      </WorkflowButton>
    </div>
  );
}

function feeActions(
  item: FeeDto,
  isBusy: boolean,
  onWorkflow: WorkflowRunner,
) {
  if (item.status === "Paid") {
    return <span className="text-xs font-medium text-success dark:text-success-light">Paid</span>;
  }

  return (
    <WorkflowButton
      permission={PERMISSIONS.feesWrite}
      disabled={isBusy}
      onClick={() => onWorkflow(() => settleFee(item.id, {
        paymentDate: today(),
        mode: "Cash",
      }))}
    >
      Pay
    </WorkflowButton>
  );
}

function libraryLoanActions(
  item: LibraryLoanDto,
  isBusy: boolean,
  onWorkflow: WorkflowRunner,
) {
  if (item.status === "Returned" || item.returnDate) {
    return <span className="text-xs font-medium text-success dark:text-success-light">Returned</span>;
  }

  return (
    <WorkflowButton
      permission={PERMISSIONS.libraryWrite}
      disabled={isBusy}
      onClick={() => onWorkflow(() => returnLibraryLoan(item.id, { returnDate: today() }))}
    >
      Return
    </WorkflowButton>
  );
}

function communicationActions(
  item: CommunicationMessageDto,
  isBusy: boolean,
  onWorkflow: WorkflowRunner,
) {
  if (item.status === "Sent") {
    return <span className="text-xs font-medium text-success dark:text-success-light">Sent</span>;
  }

  return (
    <WorkflowButton
      permission={PERMISSIONS.communicationsWrite}
      disabled={isBusy}
      onClick={() => onWorkflow(() => sendCommunicationMessage(item.id))}
    >
      Send
    </WorkflowButton>
  );
}

function noticeActions(
  item: NoticeEventDto,
  isBusy: boolean,
  onWorkflow: WorkflowRunner,
) {
  const nextStatus = item.status === "Published" ? "Archived" : "Published";

  return (
    <WorkflowButton
      permission={PERMISSIONS.noticesWrite}
      disabled={isBusy}
      onClick={() => onWorkflow(() => updateNoticeEventStatus(item.id, { status: nextStatus }))}
    >
      {nextStatus === "Published" ? "Publish" : "Archive"}
    </WorkflowButton>
  );
}

function AssetMetricCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: typeof AcademicCapIcon;
  tone: "primary" | "success" | "warning" | "error" | "secondary" | "info";
}) {
  const toneClasses: Record<typeof tone, string> = {
    primary: "bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400",
    success: "bg-success/10 text-success dark:text-success-light",
    warning: "bg-warning/10 text-warning dark:text-warning-light",
    error: "bg-error/10 text-error dark:text-error-light",
    secondary: "bg-secondary-50 text-secondary-600 dark:bg-secondary-500/10 dark:text-secondary-400",
    info: "bg-info/10 text-info dark:text-info-light",
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-gray-500 dark:text-dark-300">{label}</p>
          <p className="mt-2 truncate text-2xl font-semibold text-gray-900 dark:text-dark-50">
            {value}
          </p>
        </div>
        <div className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${toneClasses[tone]}`}>
          <Icon className="size-5" />
        </div>
      </div>
    </Card>
  );
}

function assetStatusBadge(status: string) {
  const normalized = status.toLowerCase();
  const className = normalized.includes("maintenance")
    ? "border-warning/30 bg-warning/10 text-warning dark:text-warning-light"
    : normalized.includes("available")
      ? "border-success/30 bg-success/10 text-success dark:text-success-light"
      : normalized.includes("damaged") || normalized.includes("lost")
        ? "border-error/30 bg-error/10 text-error dark:text-error-light"
        : "border-primary-300 bg-primary-50 text-primary-700 dark:border-primary-500/40 dark:bg-primary-500/10 dark:text-primary-300";

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${className}`}>
      {status}
    </span>
  );
}

function assetConditionBadge(condition: string) {
  const normalized = condition.toLowerCase();
  const className = normalized.includes("repair")
    ? "border-error/30 bg-error/10 text-error dark:text-error-light"
    : normalized.includes("fair")
      ? "border-warning/30 bg-warning/10 text-warning dark:text-warning-light"
      : "border-success/30 bg-success/10 text-success dark:text-success-light";

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${className}`}>
      {condition}
    </span>
  );
}

function uniqueOptions(values: (string | undefined)[]) {
  return [...new Set(values.filter(Boolean) as string[])]
    .sort((left, right) => left.localeCompare(right))
    .map((value) => ({ value, label: value }));
}

function isDateWithinDays(value: string | undefined, days: number) {
  if (!value) {
    return false;
  }

  const now = new Date();
  const target = new Date(`${value}T00:00:00`);
  const diff = target.getTime() - now.getTime();
  return diff >= 0 && diff <= days * 24 * 60 * 60 * 1000;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(`${value}T00:00:00`));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

const assetCsvColumns = [
  { header: "Asset Code", get: (asset: AssetDto) => asset.assetCode },
  { header: "Asset Name", get: (asset: AssetDto) => asset.name },
  { header: "Category", get: (asset: AssetDto) => asset.category },
  { header: "Brand", get: (asset: AssetDto) => asset.brand },
  { header: "Model", get: (asset: AssetDto) => asset.model },
  { header: "Serial Number", get: (asset: AssetDto) => asset.serialNumber },
  { header: "Location", get: (asset: AssetDto) => asset.location },
  { header: "Assigned To", get: (asset: AssetDto) => asset.assignedTo },
  { header: "Status", get: (asset: AssetDto) => asset.status },
  { header: "Condition", get: (asset: AssetDto) => asset.condition },
  { header: "Purchase Date", get: (asset: AssetDto) => asset.purchaseDate },
  { header: "Purchase Cost", get: (asset: AssetDto) => asset.purchaseCost.toString() },
  { header: "Current Value", get: (asset: AssetDto) => asset.currentValue.toString() },
  { header: "Warranty Expiry", get: (asset: AssetDto) => asset.warrantyExpiry },
  { header: "Next Maintenance Date", get: (asset: AssetDto) => asset.nextMaintenanceDate },
  { header: "Supplier", get: (asset: AssetDto) => asset.supplier },
  { header: "Notes", get: (asset: AssetDto) => asset.notes },
] as const;

type AssetCsvField = keyof CreateAssetPayload;

const assetImportHeaderMap: Record<string, AssetCsvField> = {
  assetcode: "assetCode",
  code: "assetCode",
  assetname: "name",
  name: "name",
  category: "category",
  brand: "brand",
  model: "model",
  serialnumber: "serialNumber",
  serial: "serialNumber",
  location: "location",
  assignedto: "assignedTo",
  status: "status",
  condition: "condition",
  purchasedate: "purchaseDate",
  purchasecost: "purchaseCost",
  currentvalue: "currentValue",
  warrantyexpiry: "warrantyExpiry",
  nextmaintenancedate: "nextMaintenanceDate",
  supplier: "supplier",
  notes: "notes",
};

function exportAssetsCsv(assets: AssetDto[]) {
  const rows = [
    assetCsvColumns.map((column) => column.header),
    ...assets.map((asset) => assetCsvColumns.map((column) => column.get(asset) ?? "")),
  ];
  downloadTextFile(
    `school-assets-${today()}.csv`,
    rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
    "text/csv;charset=utf-8",
  );
}

function parseAssetCsv(text: string): CreateAssetPayload[] {
  const rows = parseCsvRows(text).filter((row) => row.some((cell) => cell.trim()));
  if (rows.length < 2) {
    return [];
  }

  const fields = rows[0].map((header) => assetImportHeaderMap[normalizeCsvHeader(header)]);
  return rows.slice(1).map((row, rowIndex) => {
    const values: Partial<Record<AssetCsvField, string>> = {};
    fields.forEach((field, index) => {
      if (field) {
        values[field] = row[index]?.trim() ?? "";
      }
    });

    const purchaseCost = positiveCsvNumber(values.purchaseCost, 1);
    return {
      assetCode: requiredCsvValue(values.assetCode, "Asset Code", rowIndex),
      name: requiredCsvValue(values.name, "Asset Name", rowIndex),
      category: optional(values.category) ?? "Uncategorized",
      brand: optional(values.brand),
      model: optional(values.model),
      serialNumber: optional(values.serialNumber),
      location: optional(values.location) ?? "Unassigned",
      assignedTo: optional(values.assignedTo),
      status: optional(values.status) ?? "Available",
      condition: optional(values.condition) ?? "Good",
      purchaseDate: optional(values.purchaseDate) ?? today(),
      purchaseCost,
      currentValue: positiveCsvNumber(values.currentValue, purchaseCost),
      warrantyExpiry: optional(values.warrantyExpiry),
      nextMaintenanceDate: optional(values.nextMaintenanceDate),
      supplier: optional(values.supplier),
      notes: optional(values.notes),
    };
  });
}

function requiredCsvValue(value: string | undefined, label: string, rowIndex: number) {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(`${label} is required in import row ${rowIndex + 2}.`);
  }

  return trimmed;
}

function positiveCsvNumber(value: string | undefined, fallback: number) {
  const normalized = value?.replace(/[$,]/g, "").trim();
  if (!normalized) {
    return fallback;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseCsvRows(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const nextChar = text[index + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") {
        index += 1;
      }

      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  row.push(cell);
  rows.push(row);
  return rows;
}

function normalizeCsvHeader(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function csvCell(value: string | number | undefined | null) {
  const text = value == null ? "" : value.toString();
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function downloadTextFile(fileName: string, content: string, type: string) {
  const blob = new Blob([`\uFEFF${content}`], { type });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

function getAssetQrPayload(asset: AssetDto) {
  return JSON.stringify({
    type: "SchoolManagementSystem.Asset",
    assetId: asset.id,
    assetCode: asset.assetCode,
    name: asset.name,
    category: asset.category,
    location: asset.location,
    status: asset.status,
  });
}

async function printAssetQrCodes(assets: AssetDto[]) {
  if (assets.length === 0) {
    throw new Error("No assets are available to print.");
  }

  const QRCode = await import("qrcode");
  const labels = await Promise.all(
    assets.map(async (asset) => ({
      asset,
      qrCodeUrl: await QRCode.toDataURL(
        getAssetQrPayload(asset),
        { errorCorrectionLevel: "M", margin: 1, width: 160 },
      ),
    })),
  );

  const printWindow = window.open("", "_blank", "width=960,height=720");
  if (!printWindow) {
    throw new Error("The browser blocked the QR print window. Please allow popups for this site.");
  }

  printWindow.document.write(`<!doctype html>
<html>
<head>
  <title>Asset QR Codes</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 24px; font-family: Arial, sans-serif; color: #111827; }
    h1 { margin: 0 0 18px; font-size: 20px; }
    .sheet { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .label { break-inside: avoid; border: 1px solid #d7e0ee; border-radius: 8px; padding: 12px; min-height: 230px; }
    .label img { display: block; width: 128px; height: 128px; margin: 0 auto 10px; }
    .code { font-size: 15px; font-weight: 700; text-align: center; }
    .name { margin-top: 4px; font-size: 13px; text-align: center; }
    .meta { margin-top: 8px; font-size: 11px; color: #4b5563; text-align: center; }
    @media print {
      body { padding: 10mm; }
      .sheet { grid-template-columns: repeat(3, 1fr); }
    }
  </style>
</head>
<body>
  <h1>Asset QR Codes</h1>
  <div class="sheet">
    ${labels.map(({ asset, qrCodeUrl }) => `
      <section class="label">
        <img src="${qrCodeUrl}" alt="${escapeHtml(asset.assetCode)} QR code" />
        <div class="code">${escapeHtml(asset.assetCode)}</div>
        <div class="name">${escapeHtml(asset.name)}</div>
        <div class="meta">${escapeHtml(asset.category)} · ${escapeHtml(asset.location)}</div>
      </section>
    `).join("")}
  </div>
</body>
</html>`);
  printWindow.document.close();
  printWindow.focus();
  window.setTimeout(() => printWindow.print(), 300);
}

function escapeHtml(value: string | undefined | null) {
  return (value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function WorkflowButton({
  children,
  disabled,
  onClick,
  permission,
}: {
  children: ReactNode;
  disabled: boolean;
  onClick: () => Promise<void>;
  permission?: string;
}) {
  const { user } = useAuthContext();

  if (permission && !hasPermission(user, permission)) {
    return null;
  }

  return (
    <Button
      type="button"
      variant="outlined"
      className="h-8 rounded-lg px-3 text-xs"
      disabled={disabled}
      onClick={() => void onClick()}
    >
      {children}
    </Button>
  );
}

function ReportsTab({
  data,
  students,
  isLoading,
}: {
  data: EducationReferenceDataDto;
  students: StudentDto[];
  isLoading: boolean;
}) {
  const pendingAdmissions = data.admissionApplications.filter((item) => item.status !== "Accepted").length;
  const dueFees = data.fees.filter((item) => item.status !== "Paid").length;
  const openLoans = data.libraryLoans.filter((item) => item.status !== "Returned").length;
  const openWorkflows = data.workflows.filter((item) => !item.completedAt).length;

  return (
    <div className="space-y-4">
      <SimpleTable
        title="Operational Summary"
        isLoading={isLoading}
        emptyText="No report data found"
        headers={["Module", "Records", "Signal"]}
        rows={[
          ["Admission Management", data.admissionApplications.length.toString(), `${pendingAdmissions} pending`],
          ["Student Management", students.length.toString(), `${data.parents.length} parents`],
          ["Academic Management", data.classes.length.toString(), `${data.sections.length} sections`],
          ["Attendance Management", data.attendances.length.toString(), "Daily attendance"],
          ["Examination Management", data.exams.length.toString(), `${data.marks.length} marks`],
          ["Assignment Management", data.assignments.length.toString(), `${data.assignmentSubmissions.length} submissions`],
          ["Fee Management", data.fees.length.toString(), `${dueFees} due`],
          ["Staff Management", data.teachers.length.toString(), `${data.subjects.length} subjects`],
          ["Procurement Management", data.procurementRequests.length.toString(), `${data.purchaseOrders.length} purchase orders`],
          ["Library Management", data.libraryBooks.length.toString(), `${openLoans} open loans`],
          ["Transport Management", data.transportRoutes.length.toString(), `${data.transportAssignments.length} assignments`],
          ["Communication", data.communicationMessages.length.toString(), "Email/SMS queue"],
          ["Notice & Event Management", data.noticeEvents.length.toString(), "Published notices"],
          ["Workflow", data.workflows.length.toString(), `${openWorkflows} open`],
        ]}
      />
      <SimpleTable
        title="Workflow Queue"
        isLoading={isLoading}
        emptyText="No workflow instances found"
        headers={["Updated", "Module", "Item", "Status", "Assigned To", "History"]}
        rows={data.workflows.map((item) => [
          formatDateTime(item.updatedAt),
          item.module,
          (
            <span className="block min-w-0">
              <span className="block truncate font-medium text-gray-900 dark:text-dark-50">
                {item.title}
              </span>
              <span className="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-300">
                {item.workflowDefinitionName ?? item.entityType}
              </span>
            </span>
          ),
          (
            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${workflowStatusClass(item.status)}`}>
              {item.status}
            </span>
          ),
          item.assignedTo ?? item.requestedBy ?? "Unassigned",
          item.history.length.toString(),
        ])}
      />
      <SimpleTable
        title="Recent Education Activity"
        isLoading={isLoading}
        emptyText="No education activity has been recorded"
        headers={["Time", "Module", "Action", "Activity"]}
        rows={data.activities.map((item) => [
          formatActivityTime(item.createdAt),
          item.module,
          item.action,
          (
            <span className="block min-w-0">
              <span className="block truncate font-medium text-gray-900 dark:text-dark-50">
                {item.title}
              </span>
              <span className="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-300">
                {item.details ?? item.entityType}
              </span>
            </span>
          ),
        ])}
      />
    </div>
  );
}

function workflowStatusClass(status: string) {
  const normalized = status.toLowerCase();
  if (["accepted", "approved", "available", "completed", "paid", "returned", "sent"].some((item) => normalized.includes(item))) {
    return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300";
  }

  if (["rejected", "damaged", "overdue", "cancelled"].some((item) => normalized.includes(item))) {
    return "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300";
  }

  if (["ordered", "maintenance", "submitted", "review", "late"].some((item) => normalized.includes(item))) {
    return "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300";
  }

  return "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300";
}

function formatActivityTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function ActionBar({
  actions,
  onOpen,
}: {
  actions: [string, DialogKind][];
  onOpen: (kind: DialogKind) => void;
}) {
  const { user } = useAuthContext();
  const allowedActions = actions.filter(([, kind]) =>
    hasPermission(user, dialogWritePermissions[kind]),
  );

  if (allowedActions.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {allowedActions.map(([label, kind]) => (
        <Button
          key={kind}
          type="button"
          color="primary"
          variant="outlined"
          className="h-9 gap-2 rounded-lg px-3"
          onClick={() => onOpen(kind)}
        >
          <PlusIcon className="size-4" />
          <span>{label}</span>
        </Button>
      ))}
    </div>
  );
}

function SimpleTable({
  title,
  headers,
  rows,
  emptyText,
  isLoading,
}: {
  title: string;
  headers: string[];
  rows: ReactNode[][];
  emptyText: string;
  isLoading: boolean;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <h2 className="text-base font-medium text-gray-900 dark:text-dark-50">
          {title}
        </h2>
        <Badge variant="soft" color="info" className="rounded-full">
          {rows.length}
        </Badge>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-xs text-gray-600 uppercase dark:bg-dark-700 dark:text-dark-200">
            <tr>
              {headers.map((header) => (
                <th key={header} className="px-4 py-3 font-medium">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-dark-500">
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="bg-white dark:bg-dark-700">
                {row.map((cell, cellIndex) => (
                  <td
                    key={`${rowIndex}-${cellIndex}`}
                    className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
            {!isLoading && !hasRows(rows) && (
              <tr>
                <td
                  colSpan={headers.length}
                  className="px-4 py-8 text-center text-sm text-gray-500 dark:text-dark-300"
                >
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function getInitialForm(
  kind: DialogKind,
  data: EducationReferenceDataDto,
  students: StudentDto[],
): FormState {
  const currentYear = new Date().getFullYear().toString();
  const classId = firstId(data.classes);
  const academicYearId = firstId(data.academicYears);
  const roomId = firstId(data.rooms);
  const sectionId = firstId(data.sections);
  const subjectId = firstId(data.subjects);
  const teacherId = firstId(data.teachers);
  const studentId = firstId(students);
  const parentId = firstId(data.parents);
  const examId = firstId(data.exams);
  const feeTypeId = firstId(data.feeTypes);
  const feeId = firstId(data.fees);
  const transportRouteId = firstId(data.transportRoutes);
  const transportDriverId = firstId(data.transportDrivers);
  const transportVehicleId = firstId(data.transportVehicles);
  const libraryBookId = firstId(data.libraryBooks);
  const assignmentId = firstId(data.assignments);
  const assetId = firstId(data.assets);
  const assetCategoryId = firstId(data.assetCategories);
  const assetCategory = data.assetCategories[0]?.name ?? "IT Equipment";
  const assetLocation = data.assetLocations[0]?.name ?? "";
  const assetLocationId = firstId(data.assetLocations);
  const procurementVendorId = firstId(data.procurementVendors);
  const procurementRequestId = firstId(data.procurementRequests);
  const purchaseOrderId = firstId(data.purchaseOrders);
  const firstTeacherName = data.teachers[0]?.fullName ?? "";

  switch (kind) {
    case "academicYear":
      return {
        name: `Academic Year ${currentYear}`,
        startDate: `${currentYear}-01-01`,
        endDate: `${currentYear}-12-31`,
        isCurrent: "false",
      };
    case "room":
      return { roomNumber: "", name: "", location: "", capacity: "30" };
    case "class":
      return { name: "", description: "", academicYearId };
    case "section":
      return { classId, name: "", capacity: "30", roomId };
    case "subject":
      return { code: "", name: "", description: "", isActive: "true" };
    case "teacher":
      return { employeeNo: "", firstName: "", lastName: "", email: "", phone: "", qualification: "" };
    case "parent":
      return { firstName: "", lastName: "", email: "", phone: "", address: "" };
    case "student":
      return { admissionNo: "", sectionId, firstName: "", lastName: "", dob: "", gender: "", email: "", phone: "", guardianEmail: "", guardianPhone: "" };
    case "classSubject":
      return { classId, subjectId, academicYearId };
    case "teacherSubject":
      return { teacherId, subjectId, academicYearId };
    case "studentParent":
      return { studentId, parentId, relationship: "Guardian" };
    case "attendance":
      return { studentId, date: today(), status: "Present", remarks: "" };
    case "exam":
      return { name: "", classId, examDate: today(), totalMarks: "100" };
    case "marks":
      return { studentId, examId, obtainedMarks: "0", grade: "" };
    case "feeType":
      return { name: "", description: "" };
    case "fee":
      return { studentId, feeTypeId, amount: "0", dueDate: today(), status: "Due" };
    case "payment":
      return { feeId, amount: "0", paymentDate: today(), mode: "Cash", transactionId: "", receiptNo: "" };
    case "admissionApplication":
      return {
        applicationNo: `ADM-${currentYear}-`,
        applicantName: "",
        guardianName: "",
        email: "",
        phone: "",
        appliedClassId: classId,
        applicationDate: today(),
        status: "Under Review",
        notes: "",
      };
    case "transportRoute":
      return {
        routeCode: "",
        name: "",
        vehicleId: transportVehicleId,
        vehicleNo: "",
        driverId: transportDriverId,
        driverName: "",
        driverPhone: "",
        capacity: "40",
        status: "Active",
      };
    case "transportDriver":
      return { fullName: "", phone: "", licenseNo: "", licenseExpiry: "", status: "Active" };
    case "transportVehicle":
      return { vehicleNo: "", plateNo: "", model: "", capacity: "40", status: "Available" };
    case "studentTransport":
      return { studentId, transportRouteId, pickupPoint: "", dropoffPoint: "", feeAmount: "450", startDate: today(), status: "Active" };
    case "communicationMessage":
      return {
        channel: "Email",
        audience: "Parents",
        classId: "",
        sectionId: "",
        transportRouteId: "",
        subject: "",
        body: "",
        recipientCount: students.length.toString(),
        status: "Scheduled",
        scheduledAt: `${today()}T08:00`,
      };
    case "libraryBook":
      return {
        isbn: "",
        title: "",
        author: "",
        category: "General",
        copiesTotal: "1",
        copiesAvailable: "1",
        status: "Available",
      };
    case "libraryLoan":
      return {
        bookId: libraryBookId,
        studentId,
        issueDate: today(),
        dueDate: today(),
        returnDate: "",
        status: "Issued",
      };
    case "assignment":
      return {
        assignmentNo: `ASM-${currentYear}-`,
        title: "",
        description: "",
        classId,
        sectionId: "",
        subjectId,
        teacherId,
        assignedDate: today(),
        dueDate: today(),
        totalMarks: "100",
        status: "Assigned",
      };
    case "assignmentSubmission":
      return {
        assignmentId,
        studentId,
        submittedAt: `${today()}T08:00`,
        status: "Submitted",
        obtainedMarks: "",
        feedback: "",
      };
    case "asset":
      return {
        assetCode: "AST-",
        name: "",
        category: assetCategory,
        brand: "",
        model: "",
        serialNumber: "",
        location: assetLocation,
        assignedTo: "",
        status: "Available",
        condition: "Good",
        purchaseDate: today(),
        purchaseCost: "0",
        currentValue: "0",
        warrantyExpiry: "",
        nextMaintenanceDate: "",
        supplier: "",
        notes: "",
      };
    case "assetCategory":
      return { name: "", description: "", depreciationRate: "10", maintenanceCycle: "180" };
    case "assetLocation":
      return {
        name: "",
        locationType: "School Area",
        building: "",
        floor: "",
        roomNumber: "",
        responsiblePersonId: "",
        responsiblePerson: "",
      };
    case "assetAssignment":
      return {
        assetId,
        assignedToType: "Staff",
        assignedToId: teacherId,
        assignedTo: firstTeacherName,
        locationId: assetLocationId,
        assignedBy: firstTeacherName || "Administrator",
        assignedAt: `${today()}T08:00`,
        expectedReturnAt: "",
        returnCondition: "",
      };
    case "assetMaintenance":
      return {
        assetId,
        issueTitle: "",
        issueDescription: "",
        priority: "Normal",
        status: "Scheduled",
        reportedAt: `${today()}T08:00`,
        startedAt: "",
        completedAt: "",
        actualCost: "",
      };
    case "assetDocument":
      return {
        assetId,
        documentType: "Invoice",
        fileName: "",
        fileUrl: "",
        uploadedBy: "",
        uploadedAt: `${today()}T08:00`,
      };
    case "procurementVendor":
      return {
        name: "",
        contactPerson: "",
        email: "",
        phone: "",
        address: "",
        status: "Active",
      };
    case "procurementRequest":
      return {
        requestNumber: `PR-${currentYear}-`,
        title: "",
        description: "",
        requestedBy: firstTeacherName || "Administrator",
        requestedDate: today(),
        requiredByDate: "",
        priority: "Normal",
        status: "Requested",
        estimatedCost: "0",
        vendorId: procurementVendorId,
        assetCategoryId,
        assetId: "",
        approvedBy: "",
        approvedDate: "",
      };
    case "purchaseOrder":
      return {
        orderNumber: `PO-${currentYear}-`,
        procurementRequestId,
        vendorId: procurementVendorId,
        orderDate: today(),
        expectedDeliveryDate: "",
        status: "Draft",
        totalAmount: "0",
        notes: "",
      };
    case "purchaseOrderItem":
      return {
        purchaseOrderId,
        itemName: "",
        quantity: "1",
        unitCost: "0",
      };
    case "noticeEvent":
      return {
        classId: "",
        sectionId: "",
        title: "",
        category: "Notice",
        audience: "All",
        startDate: today(),
        endDate: today(),
        status: "Published",
        description: "",
      };
  }
}

function dialogTitle(kind: DialogKind) {
  const titles: Record<DialogKind, string> = {
    academicYear: "Add Academic Year",
    room: "Add Room",
    class: "Add Class",
    section: "Add Section",
    subject: "Add Subject",
    teacher: "Add Teacher",
    parent: "Add Parent",
    student: "Add Student",
    classSubject: "Assign Subject to Class",
    teacherSubject: "Assign Subject to Teacher",
    studentParent: "Link Student Parent",
    attendance: "Record Attendance",
    exam: "Add Exam",
    marks: "Record Marks",
    feeType: "Add Fee Type",
    fee: "Add Fee",
    payment: "Record Payment",
    admissionApplication: "Add Admission Application",
    transportRoute: "Add Transport Route",
    transportDriver: "Add Driver",
    transportVehicle: "Add Vehicle",
    studentTransport: "Assign Student Transport",
    communicationMessage: "Add Communication",
    libraryBook: "Add Library Book",
    libraryLoan: "Record Library Loan",
    assignment: "Add Assignment",
    assignmentSubmission: "Record Assignment Submission",
    asset: "Add Asset",
    assetCategory: "Add Asset Category",
    assetLocation: "Add Asset Location",
    assetAssignment: "Assign Asset",
    assetMaintenance: "Add Asset Maintenance",
    assetDocument: "Add Asset Document",
    procurementVendor: "Add Procurement Vendor",
    procurementRequest: "Add Procurement Request",
    purchaseOrder: "Add Purchase Order",
    purchaseOrderItem: "Add Purchase Order Item",
    noticeEvent: "Add Notice / Event",
  };

  return titles[kind];
}

function renderDialogFields({
  kind,
  form,
  updateForm,
  academicYearOptions,
  classOptions,
  roomOptions,
  sectionOptions,
  subjectOptions,
  teacherOptions,
  parentOptions,
  studentOptions,
  examOptions,
  feeTypeOptions,
  feeOptions,
  transportRouteOptions,
  transportDriverOptions,
  transportVehicleOptions,
  libraryBookOptions,
  assignmentOptions,
  assetOptions,
  assetCategoryOptions,
  assetCategoryIdOptions,
  assetLocationOptions,
  assetLocationNameOptions,
  procurementVendorOptions,
  procurementRequestOptions,
  purchaseOrderOptions,
}: {
  kind: DialogKind;
  form: FormState;
  updateForm: (key: string, value: string) => void;
  academicYearOptions: { value: string | number; label: string }[];
  classOptions: { value: string | number; label: string }[];
  roomOptions: { value: string | number; label: string }[];
  sectionOptions: { value: string | number; label: string }[];
  subjectOptions: { value: string | number; label: string }[];
  teacherOptions: { value: string | number; label: string }[];
  parentOptions: { value: string | number; label: string }[];
  studentOptions: { value: string | number; label: string }[];
  examOptions: { value: string | number; label: string }[];
  feeTypeOptions: { value: string | number; label: string }[];
  feeOptions: { value: string | number; label: string }[];
  transportRouteOptions: { value: string | number; label: string }[];
  transportDriverOptions: { value: string | number; label: string }[];
  transportVehicleOptions: { value: string | number; label: string }[];
  libraryBookOptions: { value: string | number; label: string }[];
  assignmentOptions: { value: string | number; label: string }[];
  assetOptions: { value: string | number; label: string }[];
  assetCategoryOptions: { value: string | number; label: string }[];
  assetCategoryIdOptions: { value: string | number; label: string }[];
  assetLocationOptions: { value: string | number; label: string }[];
  assetLocationNameOptions: { value: string | number; label: string }[];
  procurementVendorOptions: { value: string | number; label: string }[];
  procurementRequestOptions: { value: string | number; label: string }[];
  purchaseOrderOptions: { value: string | number; label: string }[];
}) {
  const input = (name: string, label: string, type = "text") => (
    <Input
      key={name}
      label={label}
      type={type}
      value={form[name] ?? ""}
      onChange={(event) => updateForm(name, event.target.value)}
    />
  );

  const select = (
    name: string,
    label: string,
    data: { value: string | number; label: string }[],
    onValueChange?: (value: string) => void,
  ) => (
    <Select
      key={name}
      label={label}
      data={data}
      value={form[name] ?? ""}
      onChange={(event) => {
        const value = event.target.value;
        if (onValueChange) {
          onValueChange(value);
          return;
        }

        updateForm(name, value);
      }}
    />
  );

  const classTargetOptions = [{ value: "", label: "All classes" }, ...classOptions];
  const sectionTargetOptions = [{ value: "", label: "All sections" }, ...sectionOptions];
  const transportTargetOptions = [{ value: "", label: "All routes" }, ...transportRouteOptions];
  const transportDriverSelectOptions = [{ value: "", label: "No driver" }, ...transportDriverOptions];
  const transportVehicleSelectOptions = [{ value: "", label: "No vehicle" }, ...transportVehicleOptions];
  const assetCategorySelectOptions = assetCategoryOptions.length > 0
    ? assetCategoryOptions
    : [
        { value: "IT Equipment", label: "IT Equipment" },
        { value: "Classroom Equipment", label: "Classroom Equipment" },
        { value: "Lab Equipment", label: "Lab Equipment" },
        { value: "Office Equipment", label: "Office Equipment" },
        { value: "Transport", label: "Transport" },
        { value: "Facilities", label: "Facilities" },
      ];
  const assetLocationTargetOptions = [{ value: "", label: "No location" }, ...assetLocationOptions];
  const assignmentSelectOptions = assignmentOptions.length > 0
    ? assignmentOptions
    : [{ value: "", label: "No assignments available" }];
  const procurementVendorSelectOptions = [{ value: "", label: "No vendor" }, ...procurementVendorOptions];
  const procurementVendorRequiredOptions = procurementVendorOptions.length > 0
    ? procurementVendorOptions
    : [{ value: "", label: "No vendors available" }];
  const procurementRequestSelectOptions = procurementRequestOptions.length > 0
    ? procurementRequestOptions
    : [{ value: "", label: "No requests available" }];
  const purchaseOrderSelectOptions = purchaseOrderOptions.length > 0
    ? purchaseOrderOptions
    : [{ value: "", label: "No purchase orders available" }];
  const assetCategoryIdSelectOptions = [{ value: "", label: "No category" }, ...assetCategoryIdOptions];
  const assetSelectOptions = [{ value: "", label: "No linked asset" }, ...assetOptions];
  const staffAssigneeOptions = teacherOptions.map((option) => ({
    value: option.label,
    label: option.label,
    id: option.value.toString(),
  }));
  const studentAssigneeOptions = studentOptions.map((option) => ({
    value: option.label,
    label: option.label,
    id: option.value.toString(),
  }));
  const roomAssigneeOptions = roomOptions.map((option) => ({
    value: option.label,
    label: option.label,
    id: option.value.toString(),
  }));
  const personAssigneeOptions = parentOptions.map((option) => ({
    value: option.label,
    label: option.label,
    id: option.value.toString(),
  }));
  const departmentAssigneeOptions = [
    "Administration",
    "Academic Affairs",
    "Student Services",
    "Finance",
    "Library",
    "Transport",
    "Facilities",
  ].map((label) => ({ value: label, label, id: "" }));
  const assigneeOptionsForType = (type?: string) => {
    switch (type) {
      case "Student":
        return studentAssigneeOptions;
      case "Room":
        return roomAssigneeOptions;
      case "Department":
        return departmentAssigneeOptions;
      case "Person":
        return personAssigneeOptions.length > 0 ? personAssigneeOptions : studentAssigneeOptions;
      case "Staff":
      default:
        return staffAssigneeOptions;
    }
  };
  const currentAssigneeOptions = assigneeOptionsForType(form.assignedToType || "Staff");
  const assignedByOptions = [
    { value: "Administrator", label: "Administrator" },
    { value: "System", label: "System" },
    ...staffAssigneeOptions.map((option) => ({ value: option.label, label: option.label })),
  ];
  const syncAssignee = (value: string, options = currentAssigneeOptions) => {
    const selected = options.find((option) => option.value.toString() === value);
    updateForm("assignedTo", selected?.label ?? value);
    updateForm("assignedToId", selected?.id ?? "");
  };
  const syncAssigneeType = (value: string) => {
    const nextOptions = assigneeOptionsForType(value);
    updateForm("assignedToType", value);
    syncAssignee(nextOptions[0]?.value.toString() ?? "", nextOptions);
  };

  switch (kind) {
    case "academicYear":
      return [
        input("name", "Name"),
        select("isCurrent", "Current", [
          { value: "false", label: "No" },
          { value: "true", label: "Yes" },
        ]),
        input("startDate", "Start Date", "date"),
        input("endDate", "End Date", "date"),
      ];
    case "room":
      return [
        input("roomNumber", "Room Number"),
        input("name", "Name"),
        input("location", "Location"),
        input("capacity", "Capacity", "number"),
      ];
    case "class":
      return [
        input("name", "Name"),
        select("academicYearId", "Academic Year", academicYearOptions),
        input("description", "Description"),
      ];
    case "section":
      return [
        select("classId", "Class", classOptions),
        select("roomId", "Room", roomOptions),
        input("name", "Name"),
        input("capacity", "Capacity", "number"),
      ];
    case "subject":
      return [
        input("code", "Code"),
        input("name", "Name"),
        select("isActive", "Status", [
          { value: "true", label: "Active" },
          { value: "false", label: "Inactive" },
        ]),
        input("description", "Description"),
      ];
    case "teacher":
      return [
        input("employeeNo", "Employee Number"),
        input("firstName", "First Name"),
        input("lastName", "Last Name"),
        input("email", "Email", "email"),
        input("phone", "Phone"),
        input("qualification", "Qualification"),
      ];
    case "parent":
      return [
        input("firstName", "First Name"),
        input("lastName", "Last Name"),
        input("email", "Email", "email"),
        input("phone", "Phone"),
        input("address", "Address"),
      ];
    case "student":
      return [
        input("admissionNo", "Admission Number"),
        select("sectionId", "Section", sectionOptions),
        input("firstName", "First Name"),
        input("lastName", "Last Name"),
        input("dob", "Date of Birth", "date"),
        input("gender", "Gender"),
        input("email", "Email", "email"),
        input("phone", "Phone"),
        input("guardianEmail", "Guardian Email", "email"),
        input("guardianPhone", "Guardian Phone"),
      ];
    case "classSubject":
      return [
        select("classId", "Class", classOptions),
        select("subjectId", "Subject", subjectOptions),
        select("academicYearId", "Academic Year", academicYearOptions),
      ];
    case "teacherSubject":
      return [
        select("teacherId", "Teacher", teacherOptions),
        select("subjectId", "Subject", subjectOptions),
        select("academicYearId", "Academic Year", academicYearOptions),
      ];
    case "studentParent":
      return [
        select("studentId", "Student", studentOptions),
        select("parentId", "Parent", parentOptions),
        input("relationship", "Relationship"),
      ];
    case "attendance":
      return [
        select("studentId", "Student", studentOptions),
        input("date", "Date", "date"),
        select("status", "Status", [
          { value: "Present", label: "Present" },
          { value: "Absent", label: "Absent" },
          { value: "Late", label: "Late" },
          { value: "Excused", label: "Excused" },
        ]),
        input("remarks", "Remarks"),
      ];
    case "exam":
      return [
        input("name", "Name"),
        select("classId", "Class", classOptions),
        input("examDate", "Date", "date"),
        input("totalMarks", "Total Marks", "number"),
      ];
    case "marks":
      return [
        select("studentId", "Student", studentOptions),
        select("examId", "Exam", examOptions),
        input("obtainedMarks", "Obtained Marks", "number"),
        input("grade", "Grade"),
      ];
    case "feeType":
      return [input("name", "Name"), input("description", "Description")];
    case "fee":
      return [
        select("studentId", "Student", studentOptions),
        select("feeTypeId", "Fee Type", feeTypeOptions),
        input("amount", "Amount", "number"),
        input("dueDate", "Due Date", "date"),
        select("status", "Status", [
          { value: "Due", label: "Due" },
          { value: "Paid", label: "Paid" },
          { value: "Partially Paid", label: "Partially Paid" },
        ]),
      ];
    case "payment":
      return [
        select("feeId", "Fee", feeOptions),
        input("amount", "Amount", "number"),
        input("paymentDate", "Payment Date", "date"),
        select("mode", "Mode", [
          { value: "Cash", label: "Cash" },
          { value: "Card", label: "Card" },
          { value: "Bank Transfer", label: "Bank Transfer" },
        ]),
        input("transactionId", "Transaction ID"),
        input("receiptNo", "Receipt Number"),
      ];
    case "admissionApplication":
      return [
        input("applicationNo", "Application Number"),
        input("applicantName", "Applicant Name"),
        select("appliedClassId", "Applied Class", classOptions),
        input("applicationDate", "Application Date", "date"),
        input("guardianName", "Guardian Name"),
        input("email", "Email", "email"),
        input("phone", "Phone"),
        select("status", "Status", [
          { value: "Under Review", label: "Under Review" },
          { value: "Accepted", label: "Accepted" },
          { value: "Rejected", label: "Rejected" },
          { value: "Waitlisted", label: "Waitlisted" },
        ]),
        input("notes", "Notes"),
      ];
    case "transportRoute":
      return [
        input("routeCode", "Route Code"),
        input("name", "Route Name"),
        transportVehicleOptions.length > 0
          ? select("vehicleId", "Vehicle", transportVehicleSelectOptions)
          : input("vehicleNo", "Vehicle Number"),
        transportDriverOptions.length > 0
          ? select("driverId", "Driver", transportDriverSelectOptions)
          : input("driverName", "Driver Name"),
        transportDriverOptions.length > 0 ? null : input("driverPhone", "Driver Phone"),
        input("capacity", "Capacity", "number"),
        select("status", "Status", [
          { value: "Active", label: "Active" },
          { value: "Inactive", label: "Inactive" },
        ]),
      ];
    case "transportDriver":
      return [
        input("fullName", "Driver Name"),
        input("phone", "Phone"),
        input("licenseNo", "License Number"),
        input("licenseExpiry", "License Expiry", "date"),
        select("status", "Status", [
          { value: "Active", label: "Active" },
          { value: "Inactive", label: "Inactive" },
        ]),
      ];
    case "transportVehicle":
      return [
        input("vehicleNo", "Vehicle Number"),
        input("plateNo", "Plate Number"),
        input("model", "Model"),
        input("capacity", "Capacity", "number"),
        select("status", "Status", [
          { value: "Available", label: "Available" },
          { value: "Assigned", label: "Assigned" },
          { value: "Maintenance", label: "Maintenance" },
          { value: "Inactive", label: "Inactive" },
        ]),
      ];
    case "studentTransport":
      return [
        select("studentId", "Student", studentOptions),
        select("transportRouteId", "Transport Route", transportRouteOptions),
        input("pickupPoint", "Pickup Point"),
        input("dropoffPoint", "Dropoff Point"),
        input("feeAmount", "Fee Amount", "number"),
        input("startDate", "Start Date", "date"),
        select("status", "Status", [
          { value: "Active", label: "Active" },
          { value: "Suspended", label: "Suspended" },
          { value: "Inactive", label: "Inactive" },
        ]),
      ];
    case "communicationMessage":
      return [
        select("channel", "Channel", [
          { value: "Email", label: "Email" },
          { value: "SMS", label: "SMS" },
          { value: "Email/SMS", label: "Email/SMS" },
        ]),
        select("audience", "Audience", [
          { value: "Parents", label: "Parents" },
          { value: "Students", label: "Students" },
          { value: "Teachers", label: "Teachers" },
          { value: "Transport", label: "Transport" },
        ]),
        select("classId", "Class Target", classTargetOptions),
        select("sectionId", "Section Target", sectionTargetOptions),
        select("transportRouteId", "Transport Route Target", transportTargetOptions),
        input("subject", "Subject"),
        input("recipientCount", "Recipients", "number"),
        input("scheduledAt", "Scheduled At", "datetime-local"),
        select("status", "Status", [
          { value: "Draft", label: "Draft" },
          { value: "Scheduled", label: "Scheduled" },
          { value: "Sent", label: "Sent" },
        ]),
        input("body", "Message"),
      ];
    case "libraryBook":
      return [
        input("isbn", "ISBN"),
        input("title", "Title"),
        input("author", "Author"),
        input("category", "Category"),
        input("copiesTotal", "Total Copies", "number"),
        input("copiesAvailable", "Available Copies", "number"),
        select("status", "Status", [
          { value: "Available", label: "Available" },
          { value: "Limited", label: "Limited" },
          { value: "Archived", label: "Archived" },
        ]),
      ];
    case "libraryLoan":
      return [
        select("bookId", "Book", libraryBookOptions),
        select("studentId", "Student", studentOptions),
        input("issueDate", "Issue Date", "date"),
        input("dueDate", "Due Date", "date"),
        input("returnDate", "Return Date", "date"),
        select("status", "Status", [
          { value: "Issued", label: "Issued" },
          { value: "Returned", label: "Returned" },
          { value: "Overdue", label: "Overdue" },
        ]),
      ];
    case "assignment":
      return [
        input("assignmentNo", "Assignment Number"),
        input("title", "Title"),
        select("classId", "Class", classOptions),
        select("sectionId", "Section", sectionTargetOptions),
        select("subjectId", "Subject", subjectOptions),
        select("teacherId", "Teacher", [{ value: "", label: "No teacher" }, ...teacherOptions]),
        input("assignedDate", "Assigned Date", "date"),
        input("dueDate", "Due Date", "date"),
        input("totalMarks", "Total Marks", "number"),
        select("status", "Status", [
          { value: "Assigned", label: "Assigned" },
          { value: "In Progress", label: "In Progress" },
          { value: "Completed", label: "Completed" },
          { value: "Archived", label: "Archived" },
        ]),
        input("description", "Description"),
      ];
    case "assignmentSubmission":
      return [
        select("assignmentId", "Assignment", assignmentSelectOptions),
        select("studentId", "Student", studentOptions),
        input("submittedAt", "Submitted At", "datetime-local"),
        select("status", "Status", [
          { value: "Submitted", label: "Submitted" },
          { value: "Pending", label: "Pending" },
          { value: "Late", label: "Late" },
          { value: "Graded", label: "Graded" },
        ]),
        input("obtainedMarks", "Obtained Marks", "number"),
        input("feedback", "Feedback"),
      ];
    case "asset":
      return [
        input("assetCode", "Asset Code"),
        input("name", "Asset Name"),
        select("category", "Category", assetCategorySelectOptions),
        input("serialNumber", "Serial Number"),
        input("brand", "Brand"),
        input("model", "Model"),
        input("purchaseDate", "Purchase Date", "date"),
        input("purchaseCost", "Purchase Cost", "number"),
        input("currentValue", "Current Value", "number"),
        input("supplier", "Supplier"),
        assetLocationNameOptions.length > 0
          ? select("location", "Location", assetLocationNameOptions)
          : input("location", "Location"),
        input("assignedTo", "Assigned To"),
        select("status", "Status", [
          { value: "Available", label: "Available" },
          { value: "Assigned", label: "Assigned" },
          { value: "In Use", label: "In Use" },
          { value: "Maintenance", label: "Maintenance" },
          { value: "Damaged / Lost", label: "Damaged / Lost" },
          { value: "Retired", label: "Retired" },
        ]),
        select("condition", "Condition", [
          { value: "Good", label: "Good" },
          { value: "Fair", label: "Fair" },
          { value: "Needs Repair", label: "Needs Repair" },
          { value: "Damaged", label: "Damaged" },
        ]),
        input("warrantyExpiry", "Warranty Expiry", "date"),
        input("nextMaintenanceDate", "Next Maintenance Date", "date"),
        input("notes", "Notes"),
      ];
    case "assetCategory":
      return [
        input("name", "Name"),
        input("description", "Description"),
        input("depreciationRate", "Depreciation Rate (%)", "number"),
        input("maintenanceCycle", "Maintenance Cycle (Days)", "number"),
      ];
    case "assetLocation":
      return [
        input("name", "Name"),
        select("locationType", "Location Type", [
          { value: "School Area", label: "School Area" },
          { value: "Classroom", label: "Classroom" },
          { value: "Lab", label: "Lab" },
          { value: "Office", label: "Office" },
          { value: "Storage", label: "Storage" },
          { value: "Transport Yard", label: "Transport Yard" },
        ]),
        input("building", "Building"),
        input("floor", "Floor"),
        input("roomNumber", "Room Number"),
        input("responsiblePersonId", "Responsible Person ID", "number"),
        input("responsiblePerson", "Responsible Person Name"),
      ];
    case "assetAssignment":
      return [
        select("assetId", "Asset", assetOptions),
        select("assignedToType", "Assigned To Type", [
          { value: "Staff", label: "Staff" },
          { value: "Student", label: "Student" },
          { value: "Room", label: "Room" },
          { value: "Department", label: "Department" },
          { value: "Person", label: "Person" },
        ], syncAssigneeType),
        input("assignedToId", "Assigned To ID", "number"),
        currentAssigneeOptions.length > 0
          ? select("assignedTo", "Assigned To", currentAssigneeOptions, syncAssignee)
          : input("assignedTo", "Assigned To"),
        select("locationId", "Location", assetLocationTargetOptions),
        select("assignedBy", "Assigned By", assignedByOptions),
        input("assignedAt", "Assigned At", "datetime-local"),
        input("expectedReturnAt", "Expected Return At", "datetime-local"),
        input("returnCondition", "Return Condition"),
      ];
    case "assetMaintenance":
      return [
        select("assetId", "Asset", assetOptions),
        input("issueTitle", "Issue Title"),
        input("issueDescription", "Issue Description"),
        select("priority", "Priority", [
          { value: "Low", label: "Low" },
          { value: "Normal", label: "Normal" },
          { value: "High", label: "High" },
          { value: "Critical", label: "Critical" },
        ]),
        select("status", "Status", [
          { value: "Scheduled", label: "Scheduled" },
          { value: "In Progress", label: "In Progress" },
          { value: "Completed", label: "Completed" },
          { value: "Closed", label: "Closed" },
        ]),
        input("reportedAt", "Reported At", "datetime-local"),
        input("startedAt", "Started At", "datetime-local"),
        input("completedAt", "Completed At", "datetime-local"),
        input("actualCost", "Actual Cost", "number"),
      ];
    case "assetDocument":
      return [
        select("assetId", "Asset", assetOptions),
        select("documentType", "Document Type", [
          { value: "Invoice", label: "Invoice" },
          { value: "Warranty", label: "Warranty" },
          { value: "Photo", label: "Photo" },
          { value: "Manual", label: "Manual" },
          { value: "Other", label: "Other" },
        ]),
        input("fileName", "File Name"),
        input("fileUrl", "File URL"),
        input("uploadedBy", "Uploaded By"),
        input("uploadedAt", "Uploaded At", "datetime-local"),
      ];
    case "procurementVendor":
      return [
        input("name", "Vendor Name"),
        input("contactPerson", "Contact Person"),
        input("email", "Email", "email"),
        input("phone", "Phone"),
        select("status", "Status", [
          { value: "Active", label: "Active" },
          { value: "Inactive", label: "Inactive" },
          { value: "Preferred", label: "Preferred" },
        ]),
        input("address", "Address"),
      ];
    case "procurementRequest":
      return [
        input("requestNumber", "Request Number"),
        input("title", "Title"),
        input("requestedBy", "Requested By"),
        input("requestedDate", "Requested Date", "date"),
        input("requiredByDate", "Required By", "date"),
        select("priority", "Priority", [
          { value: "Low", label: "Low" },
          { value: "Normal", label: "Normal" },
          { value: "High", label: "High" },
          { value: "Critical", label: "Critical" },
        ]),
        select("status", "Status", [
          { value: "Requested", label: "Requested" },
          { value: "Approved", label: "Approved" },
          { value: "Ordered", label: "Ordered" },
          { value: "Received", label: "Received" },
          { value: "Cancelled", label: "Cancelled" },
        ]),
        input("estimatedCost", "Estimated Cost", "number"),
        select("vendorId", "Vendor", procurementVendorSelectOptions),
        select("assetCategoryId", "Asset Category", assetCategoryIdSelectOptions),
        select("assetId", "Linked Asset", assetSelectOptions),
        input("approvedBy", "Approved By"),
        input("approvedDate", "Approved Date", "date"),
        input("description", "Description"),
      ];
    case "purchaseOrder":
      return [
        input("orderNumber", "Order Number"),
        select("procurementRequestId", "Procurement Request", procurementRequestSelectOptions),
        select("vendorId", "Vendor", procurementVendorRequiredOptions),
        input("orderDate", "Order Date", "date"),
        input("expectedDeliveryDate", "Expected Delivery", "date"),
        select("status", "Status", [
          { value: "Draft", label: "Draft" },
          { value: "Ordered", label: "Ordered" },
          { value: "Partially Received", label: "Partially Received" },
          { value: "Received", label: "Received" },
          { value: "Cancelled", label: "Cancelled" },
        ]),
        input("totalAmount", "Total Amount", "number"),
        input("notes", "Notes"),
      ];
    case "purchaseOrderItem":
      return [
        select("purchaseOrderId", "Purchase Order", purchaseOrderSelectOptions),
        input("itemName", "Item Name"),
        input("quantity", "Quantity", "number"),
        input("unitCost", "Unit Cost", "number"),
      ];
    case "noticeEvent":
      return [
        input("title", "Title"),
        select("category", "Category", [
          { value: "Notice", label: "Notice" },
          { value: "Event", label: "Event" },
          { value: "Holiday", label: "Holiday" },
          { value: "Exam", label: "Exam" },
        ]),
        select("audience", "Audience", [
          { value: "All", label: "All" },
          { value: "Students", label: "Students" },
          { value: "Parents", label: "Parents" },
          { value: "Teachers", label: "Teachers" },
          { value: "Staff", label: "Staff" },
        ]),
        select("classId", "Class Target", classTargetOptions),
        select("sectionId", "Section Target", sectionTargetOptions),
        input("startDate", "Start Date", "date"),
        input("endDate", "End Date", "date"),
        select("status", "Status", [
          { value: "Draft", label: "Draft" },
          { value: "Published", label: "Published" },
          { value: "Archived", label: "Archived" },
        ]),
        input("description", "Description"),
      ];
  }
}
