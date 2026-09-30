import {
  AcademicCapIcon,
  BanknotesIcon,
  BellAlertIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ClipboardDocumentCheckIcon,
  DocumentTextIcon,
  MegaphoneIcon,
  TruckIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import * as signalR from "@microsoft/signalr";
import { ElementType, ReactNode, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { toast } from "sonner";

import { Page } from "@/components/shared/Page";
import { Badge, Card } from "@/components/ui";
import { JWT_HOST_API } from "@/configs/auth";
import {
  AssignmentDto,
  EducationReferenceDataDto,
  getApiErrorMessage,
  getEducationReferenceData,
  getStudentChatContext,
  StudentChatContextDto,
  StudentChatStudentDto,
} from "@/app/services/schoolApi";

type StudentModuleKey =
  | "dashboard"
  | "profile"
  | "classes"
  | "attendance"
  | "assignments"
  | "exams"
  | "fees"
  | "library"
  | "transport"
  | "notices"
  | "documents";

const moduleKeys = [
  "dashboard",
  "profile",
  "classes",
  "attendance",
  "assignments",
  "exams",
  "fees",
  "library",
  "transport",
  "notices",
  "documents",
] as const;

const moduleConfig: Record<
  StudentModuleKey,
  { titleKey: string; title: string; subtitle: string; icon: ElementType }
> = {
  dashboard: {
    titleKey: "nav.student.dashboard",
    title: "Dashboard",
    subtitle: "Your school overview",
    icon: AcademicCapIcon,
  },
  profile: {
    titleKey: "nav.student.profile",
    title: "My Profile",
    subtitle: "Your student record",
    icon: UserIcon,
  },
  classes: {
    titleKey: "nav.student.classes",
    title: "My Classes & Timetable",
    subtitle: "Class, subjects, and timetable information",
    icon: CalendarDaysIcon,
  },
  attendance: {
    titleKey: "nav.student.attendance",
    title: "Attendance Tracking",
    subtitle: "Your attendance history",
    icon: ClipboardDocumentCheckIcon,
  },
  assignments: {
    titleKey: "nav.student.assignments",
    title: "Homework / Assignments",
    subtitle: "Assigned work and submission status",
    icon: DocumentTextIcon,
  },
  exams: {
    titleKey: "nav.student.exams",
    title: "Exams & Results",
    subtitle: "Marks and exam results",
    icon: CheckCircleIcon,
  },
  fees: {
    titleKey: "nav.student.fees",
    title: "Fee Status & Payments",
    subtitle: "Fees, due dates, and payments",
    icon: BanknotesIcon,
  },
  library: {
    titleKey: "nav.student.library",
    title: "Library Services",
    subtitle: "Loans and available library books",
    icon: BookOpenIcon,
  },
  transport: {
    titleKey: "nav.student.transport",
    title: "Transport Info",
    subtitle: "Route, pickup, and transport fee information",
    icon: TruckIcon,
  },
  notices: {
    titleKey: "nav.student.notices",
    title: "Notices & Events",
    subtitle: "School announcements for students",
    icon: MegaphoneIcon,
  },
  documents: {
    titleKey: "nav.student.documents",
    title: "Documents & Certificates",
    subtitle: "Student documents and certificates",
    icon: DocumentTextIcon,
  },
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

export default function StudentPortalPage() {
  const { t } = useTranslation();
  const { section } = useParams();
  const activeModule = isStudentModule(section) ? section : "dashboard";
  const config = moduleConfig[activeModule];
  const Icon = config.icon;
  const [data, setData] = useState<EducationReferenceDataDto>(emptyReferenceData);
  const [context, setContext] = useState<StudentChatContextDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [latestAssignment, setLatestAssignment] = useState<AssignmentDto | null>(null);
  const [assignmentConnectionStatus, setAssignmentConnectionStatus] = useState<
    "connecting" | "connected" | "reconnecting" | "disconnected"
  >("disconnected");

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setIsLoading(true);
      setError(null);

      try {
        const [chatContext, referenceData] = await Promise.all([
          getStudentChatContext(),
          getEducationReferenceData(),
        ]);

        if (!isMounted) return;
        setContext(chatContext);
        setData(referenceData);
      } catch (requestError) {
        if (isMounted) {
          setError(getApiErrorMessage(requestError));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  const studentId = context?.currentStudentId ?? context?.students[0]?.id ?? null;
  const student = useMemo(
    () => context?.students.find((item) => item.id === studentId) ?? null,
    [context?.students, studentId],
  );
  const model = useMemo(
    () => buildStudentModel(data, student, studentId),
    [data, student, studentId],
  );

  useEffect(() => {
    if (!studentId) return;

    let isStopped = false;
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${JWT_HOST_API}/hubs/student-portal`, {
        accessTokenFactory: () => window.localStorage.getItem("authToken") ?? "",
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    setAssignmentConnectionStatus("connecting");

    const handleAssignmentCreated = (assignment: AssignmentDto) => {
      setData((current) => {
        const exists = current.assignments.some((item) => item.id === assignment.id);
        const assignments = exists
          ? current.assignments.map((item) => (item.id === assignment.id ? assignment : item))
          : [assignment, ...current.assignments];

        return {
          ...current,
          assignments,
        };
      });
      setLatestAssignment(assignment);
      toast("New assignment posted", {
        description: `${assignment.title} - due ${formatDate(assignment.dueDate)}`,
      });
    };

    connection.on("StudentAssignmentCreated", handleAssignmentCreated);
    connection.onreconnecting(() => setAssignmentConnectionStatus("reconnecting"));
    connection.onreconnected(async () => {
      setAssignmentConnectionStatus("connected");
      await connection.invoke("JoinStudentPortal", studentId);
    });
    connection.onclose(() => {
      if (!isStopped) {
        setAssignmentConnectionStatus("disconnected");
      }
    });

    async function start() {
      try {
        await connection.start();
        if (isStopped) return;

        setAssignmentConnectionStatus("connected");
        await connection.invoke("JoinStudentPortal", studentId);
      } catch (requestError) {
        setAssignmentConnectionStatus("disconnected");
        toast("Assignment notifications are offline", {
          description: getApiErrorMessage(requestError),
        });
      }
    }

    void start();

    return () => {
      isStopped = true;
      connection.off("StudentAssignmentCreated", handleAssignmentCreated);
      void connection.stop();
    };
  }, [studentId]);

  return (
    <Page title={t(config.titleKey, { defaultValue: config.title })}>
      <div className="transition-content px-(--margin-x) py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-dark-300">
              Student portal
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-gray-900 dark:text-dark-50">
              {t(config.titleKey, { defaultValue: config.title })}
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-dark-300">
              {config.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 px-4 py-3 dark:border-dark-500">
            <Icon className="size-6 text-primary-600 dark:text-primary-400" />
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-dark-50">
                {student?.fullName ?? "Student account"}
              </p>
              <p className="text-xs text-gray-500 dark:text-dark-300">
                {student?.studentNumber ?? "Linked student profile"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Badge
            variant="soft"
            color={assignmentConnectionStatus === "connected" ? "primary" : "neutral"}
            className="rounded-full"
          >
            Assignments {assignmentConnectionStatus === "connected" ? "live" : "offline"}
          </Badge>
          {latestAssignment && (
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-900 dark:border-primary-500/30 dark:bg-primary-500/10 dark:text-primary-100">
              <BellAlertIcon className="size-5 shrink-0 text-primary-600 dark:text-primary-300" />
              <div className="min-w-0">
                <p className="font-semibold">New assignment posted</p>
                <p className="truncate">
                  {latestAssignment.title} · {latestAssignment.subjectName} · due {formatDate(latestAssignment.dueDate)}
                </p>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-error/30 bg-error/10 px-4 py-3 text-sm text-error dark:text-error-light">
            {error}
          </div>
        )}

        {!isLoading && !student && !error && (
          <div className="mt-5 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm text-warning dark:text-warning-light">
            No student profile is linked to this account.
          </div>
        )}

        <div className="mt-5">
          {renderModule(activeModule, model, isLoading)}
        </div>
      </div>
    </Page>
  );
}

function buildStudentModel(
  data: EducationReferenceDataDto,
  student: StudentChatStudentDto | null,
  studentId: number | null,
) {
  const fees = studentId ? data.fees.filter((item) => item.studentId === studentId) : [];
  const feeIds = new Set(fees.map((item) => item.id));
  const payments = data.payments.filter((item) => feeIds.has(item.feeId));
  const marks = studentId ? data.marks.filter((item) => item.studentId === studentId) : [];
  const attendances = studentId
    ? data.attendances.filter((item) => item.studentId === studentId)
    : [];
  const loans = studentId ? data.libraryLoans.filter((item) => item.studentId === studentId) : [];
  const transportAssignments = studentId
    ? data.transportAssignments.filter((item) => item.studentId === studentId)
    : [];
  const assignmentSubmissions = studentId
    ? data.assignmentSubmissions.filter((item) => item.studentId === studentId)
    : [];
  const submissionByAssignment = new Map(
    assignmentSubmissions.map((item) => [item.assignmentId, item]),
  );
  const assignments = student
    ? data.assignments
        .filter((item) => item.className === student.gradeLevel && (!item.sectionId || item.sectionId === student.sectionId))
        .slice()
        .sort((left, right) => new Date(right.assignedDate).getTime() - new Date(left.assignedDate).getTime())
    : [];
  const notices = data.noticeEvents.filter((item) => {
    const audience = item.audience.toLowerCase();
    const isStudentAudience =
      audience.includes("all") ||
      audience.includes("student") ||
      audience.includes("parent");

    return item.status.toLowerCase() !== "draft" && isStudentAudience;
  });
  const activeSubjects = data.subjects.filter((item) => item.isActive);
  const dueFees = fees.filter((item) => item.status.toLowerCase() !== "paid");
  const presentDays = attendances.filter((item) =>
    item.status.toLowerCase().includes("present"),
  ).length;
  const attendanceRate =
    attendances.length === 0 ? "0%" : `${Math.round((presentDays / attendances.length) * 100)}%`;

  return {
    data,
    student,
    fees,
    payments,
    marks,
    attendances,
    loans,
    transportAssignments,
    assignments,
    assignmentSubmissions,
    submissionByAssignment,
    notices,
    activeSubjects,
    dueFees,
    attendanceRate,
  };
}

function renderModule(
  activeModule: StudentModuleKey,
  model: ReturnType<typeof buildStudentModel>,
  isLoading: boolean,
) {
  switch (activeModule) {
    case "profile":
      return <ProfileModule model={model} isLoading={isLoading} />;
    case "classes":
      return <ClassesModule model={model} isLoading={isLoading} />;
    case "attendance":
      return <AttendanceModule model={model} isLoading={isLoading} />;
    case "assignments":
      return <AssignmentsModule model={model} isLoading={isLoading} />;
    case "exams":
      return <ExamsModule model={model} isLoading={isLoading} />;
    case "fees":
      return <FeesModule model={model} isLoading={isLoading} />;
    case "library":
      return <LibraryModule model={model} isLoading={isLoading} />;
    case "transport":
      return <TransportModule model={model} isLoading={isLoading} />;
    case "notices":
      return <NoticesModule model={model} isLoading={isLoading} />;
    case "documents":
      return <DocumentsModule isLoading={isLoading} />;
    case "dashboard":
    default:
      return <DashboardModule model={model} isLoading={isLoading} />;
  }
}

function DashboardModule({
  model,
  isLoading,
}: {
  model: ReturnType<typeof buildStudentModel>;
  isLoading: boolean;
}) {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Grade" value={model.student?.gradeLevel ?? "Not assigned"} icon={AcademicCapIcon} />
        <MetricCard label="Attendance" value={model.attendanceRate} icon={ClipboardDocumentCheckIcon} />
        <MetricCard label="Due Fees" value={model.dueFees.length.toString()} icon={BanknotesIcon} />
        <MetricCard label="Notices" value={model.notices.length.toString()} icon={MegaphoneIcon} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <ProfileModule model={model} isLoading={isLoading} compact />
        <NoticesModule model={model} isLoading={isLoading} compact />
      </div>
    </div>
  );
}

function ProfileModule({
  model,
  isLoading,
  compact,
}: {
  model: ReturnType<typeof buildStudentModel>;
  isLoading: boolean;
  compact?: boolean;
}) {
  return (
    <DataPanel
      title="Student Profile"
      isLoading={isLoading}
      emptyText="No profile information found"
      rows={[
        ["Name", model.student?.fullName],
        ["Student No", model.student?.studentNumber],
        ["Grade", model.student?.gradeLevel],
        ["Email", model.student?.email],
      ]}
      compact={compact}
    />
  );
}

function ClassesModule({
  model,
  isLoading,
}: {
  model: ReturnType<typeof buildStudentModel>;
  isLoading: boolean;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <SimpleTable
        title="My Subjects"
        isLoading={isLoading}
        emptyText="No active subjects found"
        headers={["Subject", "Code", "Status"]}
        rows={model.activeSubjects.map((subject) => [
          subject.name,
          subject.code,
          subject.isActive ? "Active" : "Inactive",
        ])}
      />
      <SimpleTable
        title="Timetable"
        isLoading={isLoading}
        emptyText="No timetable entries recorded yet"
        headers={["Class", "Academic Year", "Room"]}
        rows={model.data.sections
          .filter((section) => section.className === model.student?.gradeLevel)
          .map((section) => [section.className, section.name, section.roomName])}
      />
    </div>
  );
}

function AttendanceModule({
  model,
  isLoading,
}: {
  model: ReturnType<typeof buildStudentModel>;
  isLoading: boolean;
}) {
  return (
    <SimpleTable
      title="Attendance History"
      isLoading={isLoading}
      emptyText="No attendance records found"
      headers={["Date", "Status", "Remarks"]}
      rows={model.attendances.map((item) => [
        formatDate(item.date),
        <StatusBadge key={item.id} value={item.status} />,
        item.remarks ?? "None",
      ])}
    />
  );
}

function AssignmentsModule({
  model,
  isLoading,
}: {
  model: ReturnType<typeof buildStudentModel>;
  isLoading: boolean;
}) {
  return (
    <SimpleTable
      title="Homework / Assignments"
      isLoading={isLoading}
      emptyText="No homework assignments have been recorded yet"
      headers={["Subject", "Assignment", "Due", "Marks", "Status"]}
      rows={model.assignments.map((assignment) => {
        const submission = model.submissionByAssignment.get(assignment.id);
        return [
          assignment.subjectName,
          assignment.title,
          formatDate(assignment.dueDate),
          submission?.obtainedMarks == null ? `${assignment.totalMarks}` : `${submission.obtainedMarks}/${assignment.totalMarks}`,
          <StatusBadge key={assignment.id} value={submission?.status ?? assignment.status} />,
        ];
      })}
    />
  );
}

function ExamsModule({
  model,
  isLoading,
}: {
  model: ReturnType<typeof buildStudentModel>;
  isLoading: boolean;
}) {
  return (
    <SimpleTable
      title="Exams & Results"
      isLoading={isLoading}
      emptyText="No exam results found"
      headers={["Exam", "Marks", "Grade"]}
      rows={model.marks.map((mark) => [
        mark.examName,
        mark.obtainedMarks.toString(),
        mark.grade ?? "Not graded",
      ])}
    />
  );
}

function FeesModule({
  model,
  isLoading,
}: {
  model: ReturnType<typeof buildStudentModel>;
  isLoading: boolean;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <SimpleTable
        title="Fee Status"
        isLoading={isLoading}
        emptyText="No fee records found"
        headers={["Type", "Amount", "Due", "Status"]}
        rows={model.fees.map((fee) => [
          fee.feeTypeName,
          currency(fee.amount),
          formatDate(fee.dueDate),
          <StatusBadge key={fee.id} value={fee.status} />,
        ])}
      />
      <SimpleTable
        title="Payments"
        isLoading={isLoading}
        emptyText="No payments found"
        headers={["Date", "Amount", "Mode", "Receipt"]}
        rows={model.payments.map((payment) => [
          formatDate(payment.paymentDate),
          currency(payment.amount),
          payment.mode,
          payment.receiptNo ?? "Not issued",
        ])}
      />
    </div>
  );
}

function LibraryModule({
  model,
  isLoading,
}: {
  model: ReturnType<typeof buildStudentModel>;
  isLoading: boolean;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <SimpleTable
        title="My Library Loans"
        isLoading={isLoading}
        emptyText="No library loans found"
        headers={["Book", "Issue", "Due", "Status"]}
        rows={model.loans.map((loan) => [
          loan.bookTitle,
          formatDate(loan.issueDate),
          formatDate(loan.dueDate),
          <StatusBadge key={loan.id} value={loan.status} />,
        ])}
      />
      <SimpleTable
        title="Available Books"
        isLoading={isLoading}
        emptyText="No available books found"
        headers={["Book", "Category", "Available"]}
        rows={model.data.libraryBooks
          .filter((book) => book.copiesAvailable > 0)
          .map((book) => [book.title, book.category ?? "General", book.copiesAvailable.toString()])}
      />
    </div>
  );
}

function TransportModule({
  model,
  isLoading,
}: {
  model: ReturnType<typeof buildStudentModel>;
  isLoading: boolean;
}) {
  return (
    <SimpleTable
      title="Transport Info"
      isLoading={isLoading}
      emptyText="No transport assignment found"
      headers={["Route", "Pickup", "Dropoff", "Fee", "Status"]}
      rows={model.transportAssignments.map((item) => [
        item.routeName,
        item.pickupPoint,
        item.dropoffPoint ?? "Not assigned",
        currency(item.feeAmount),
        <StatusBadge key={item.id} value={item.status} />,
      ])}
    />
  );
}

function NoticesModule({
  model,
  isLoading,
  compact,
}: {
  model: ReturnType<typeof buildStudentModel>;
  isLoading: boolean;
  compact?: boolean;
}) {
  const rows = (compact ? model.notices.slice(0, 5) : model.notices).map((notice) => [
    notice.title,
    notice.category,
    `${formatDate(notice.startDate)} - ${formatDate(notice.endDate)}`,
    <StatusBadge key={notice.id} value={notice.status} />,
  ]);

  return (
    <SimpleTable
      title="Notices & Events"
      isLoading={isLoading}
      emptyText="No notices or events found"
      headers={["Title", "Category", "Date", "Status"]}
      rows={rows}
    />
  );
}

function DocumentsModule({ isLoading }: { isLoading: boolean }) {
  return (
    <SimpleTable
      title="Documents & Certificates"
      isLoading={isLoading}
      emptyText="No documents or certificates have been uploaded yet"
      headers={["Document", "Type", "Status"]}
      rows={[]}
    />
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: ElementType;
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
        <div className="rounded-lg bg-primary-50 p-3 text-primary-600 dark:bg-primary-500/10 dark:text-primary-300">
          <Icon className="size-6" />
        </div>
      </div>
    </Card>
  );
}

function DataPanel({
  title,
  rows,
  emptyText,
  isLoading,
  compact,
}: {
  title: string;
  rows: [string, ReactNode | undefined][];
  emptyText: string;
  isLoading: boolean;
  compact?: boolean;
}) {
  const visibleRows = rows.filter(([, value]) => value !== undefined && value !== "");

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <h2 className="text-base font-medium text-gray-900 dark:text-dark-50">
          {title}
        </h2>
        <Badge variant="soft" color="info" className="rounded-full">
          {visibleRows.length}
        </Badge>
      </div>
      <div className={compact ? "px-4 pb-4" : "px-4 pb-5"}>
        {isLoading ? (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-dark-300">
            Loading
          </p>
        ) : visibleRows.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gray-300 py-8 text-center text-sm text-gray-500 dark:border-dark-500 dark:text-dark-300">
            {emptyText}
          </p>
        ) : (
          <dl className="grid gap-3 sm:grid-cols-2">
            {visibleRows.map(([label, value]) => (
              <div
                key={label}
                className="rounded-lg border border-gray-200 px-3 py-2 dark:border-dark-500"
              >
                <dt className="text-xs font-medium uppercase text-gray-500 dark:text-dark-300">
                  {label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-gray-900 dark:text-dark-50">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Card>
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
            {isLoading ? (
              <tr>
                <td
                  className="px-4 py-10 text-center text-sm text-gray-500 dark:text-dark-300"
                  colSpan={headers.length}
                >
                  Loading
                </td>
              </tr>
            ) : rows.length > 0 ? (
              rows.map((row, rowIndex) => (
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
              ))
            ) : (
              <tr>
                <td
                  className="px-4 py-10 text-center text-sm text-gray-500 dark:text-dark-300"
                  colSpan={headers.length}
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

function StatusBadge({ value }: { value: string }) {
  const normalized = value.toLowerCase();
  const color =
    normalized.includes("paid") ||
    normalized.includes("present") ||
    normalized.includes("active") ||
    normalized.includes("clear") ||
    normalized.includes("published")
      ? "success"
      : normalized.includes("pending") ||
          normalized.includes("due") ||
          normalized.includes("absent")
        ? "warning"
        : "info";

  return (
    <Badge variant="soft" color={color} className="rounded-full">
      {value}
    </Badge>
  );
}

function isStudentModule(value: string | undefined): value is StudentModuleKey {
  return moduleKeys.includes(value as StudentModuleKey);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function currency(value: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}
