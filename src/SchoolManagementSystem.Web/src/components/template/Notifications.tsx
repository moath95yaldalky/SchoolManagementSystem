import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react";
import {
  ArchiveBoxXMarkIcon,
  BellAlertIcon,
  DocumentTextIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import * as signalR from "@microsoft/signalr";
import clsx from "clsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

import { useAuthContext } from "@/app/contexts/auth/context";
import {
  AssignmentDto,
  getEducationReferenceData,
  getStudentChatContext,
  StudentChatStudentDto,
} from "@/app/services/schoolApi";
import { PERMISSIONS, hasPermission } from "@/app/security/permissions";
import { Avatar, AvatarDot, Badge, Button } from "@/components/ui";
import { JWT_HOST_API } from "@/configs/auth";

type ConnectionStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected";

interface AssignmentNotification {
  id: string;
  assignmentId: number;
  title: string;
  description: string;
  time: string;
  isLive: boolean;
}

const selectedStudentStorageKey = "studentChat.currentStudentId";

export function Notifications() {
  const { isAuthenticated, user } = useAuthContext();
  const [student, setStudent] = useState<StudentChatStudentDto | null>(null);
  const [notifications, setNotifications] = useState<AssignmentNotification[]>(
    [],
  );
  const [unreadCount, setUnreadCount] = useState(0);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("disconnected");
  const studentIdRef = useRef<number | null>(null);
  const canUseAssignments = hasPermission(user, PERMISSIONS.studentPortalRead);

  useEffect(() => {
    studentIdRef.current = student?.id ?? null;
  }, [student?.id]);

  useEffect(() => {
    if (!isAuthenticated || !canUseAssignments) {
      setStudent(null);
      setNotifications([]);
      setUnreadCount(0);
      setConnectionStatus("disconnected");
      return;
    }

    let isMounted = true;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    function scheduleRetry() {
      if (!isMounted || retryTimer) return;

      retryTimer = setTimeout(() => {
        retryTimer = undefined;
        void loadStudentContext();
      }, 3000);
    }

    async function loadStudentContext() {
      try {
        const context = await getStudentChatContext();
        const storedStudentId = getStoredSelectedStudentId();
        const selectedStudent =
          context.students.find((item) => item.id === storedStudentId) ??
          context.students.find((item) => item.id === context.currentStudentId) ??
          context.students[0] ??
          null;

        if (!isMounted) return;
        setStudent(selectedStudent);
      } catch {
        if (isMounted) {
          setStudent(null);
          scheduleRetry();
        }
      }
    }

    void loadStudentContext();

    const handleCurrentStudentChange = () => {
      void loadStudentContext();
    };

    window.addEventListener("student-chat-current-student", handleCurrentStudentChange);
    window.addEventListener("storage", handleCurrentStudentChange);

    return () => {
      isMounted = false;
      if (retryTimer) {
        clearTimeout(retryTimer);
      }
      window.removeEventListener(
        "student-chat-current-student",
        handleCurrentStudentChange,
      );
      window.removeEventListener("storage", handleCurrentStudentChange);
    };
  }, [canUseAssignments, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !canUseAssignments || !student) return;

    let isMounted = true;
    const selectedStudent = student;

    async function loadRecentAssignments() {
      try {
        const educationData = await getEducationReferenceData();
        const recentAssignments = educationData.assignments
          .filter((assignment) =>
            isAssignmentForStudent(assignment, selectedStudent),
          )
          .slice()
          .sort(
            (first, second) =>
              new Date(second.assignedDate).getTime() -
              new Date(first.assignedDate).getTime(),
          )
          .slice(0, 5)
          .map((assignment) => toAssignmentNotification(assignment, false));

        if (isMounted) {
          setNotifications(recentAssignments);
          setUnreadCount(0);
        }
      } catch {
        if (isMounted) {
          setNotifications([]);
        }
      }
    }

    void loadRecentAssignments();

    return () => {
      isMounted = false;
    };
  }, [canUseAssignments, isAuthenticated, student]);

  useEffect(() => {
    if (!isAuthenticated || !canUseAssignments || !student?.id) return;

    let isStopped = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    const selectedStudentId = student.id;
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${JWT_HOST_API}/hubs/student-portal`, {
        accessTokenFactory: () => window.localStorage.getItem("authToken") ?? "",
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    const handleAssignmentCreated = (assignment: AssignmentDto) => {
      if (!studentIdRef.current) return;

      setNotifications((current) => {
        const nextNotification = toAssignmentNotification(assignment, true);
        const withoutDuplicate = current.filter(
          (item) => item.assignmentId !== assignment.id,
        );

        return [nextNotification, ...withoutDuplicate].slice(0, 10);
      });
      setUnreadCount((current) => current + 1);
      toast("New assignment posted", {
        description: `${assignment.title} - due ${formatDate(assignment.dueDate)}`,
      });

      if (
        typeof window.Notification !== "undefined" &&
        window.Notification.permission === "granted"
      ) {
        new window.Notification("New assignment posted", {
          body: `${assignment.title} - due ${formatDate(assignment.dueDate)}`,
        });
      }
    };

    connection.on("StudentAssignmentCreated", handleAssignmentCreated);
    connection.onreconnecting(() => setConnectionStatus("reconnecting"));
    connection.onreconnected(async () => {
      setConnectionStatus("connected");
      const currentStudentId = studentIdRef.current;
      if (currentStudentId) {
        await connection.invoke("JoinStudentPortal", currentStudentId);
      }
    });
    connection.onclose(() => {
      if (!isStopped) {
        setConnectionStatus("disconnected");
        scheduleReconnect();
      }
    });

    function scheduleReconnect() {
      if (isStopped || reconnectTimer) return;

      reconnectTimer = setTimeout(() => {
        reconnectTimer = undefined;
        void start();
      }, 3000);
    }

    async function start() {
      try {
        setConnectionStatus("connecting");
        await connection.start();
        if (isStopped) return;

        setConnectionStatus("connected");
        await connection.invoke("JoinStudentPortal", selectedStudentId);
      } catch {
        if (!isStopped) {
          setConnectionStatus("disconnected");
          scheduleReconnect();
        }
      }
    }

    void start();

    return () => {
      isStopped = true;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
      connection.off("StudentAssignmentCreated", handleAssignmentCreated);
      void connection.stop();
    };
  }, [canUseAssignments, isAuthenticated, student?.id]);

  const statusLabel = useMemo(() => {
    if (connectionStatus === "connected") return "Assignments live";
    if (connectionStatus === "connecting" || connectionStatus === "reconnecting") {
      return "Assignments connecting";
    }
    return "Assignments offline";
  }, [connectionStatus]);

  if (!canUseAssignments) {
    return null;
  }

  return (
    <Popover className="relative flex">
      <PopoverButton
        type="button"
        title="Assignment notifications"
        className={clsx(
          "relative flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-semibold outline-hidden transition-colors",
          unreadCount > 0
            ? "border-primary-500 bg-primary-600 text-white shadow-sm shadow-primary-950/20"
            : "border-gray-700 bg-white/5 text-gray-200 hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white",
        )}
        onClick={() => setUnreadCount(0)}
      >
        <span className="relative">
          <BellAlertIcon className="size-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-red-500 ring-2 ring-gray-950" />
          )}
          {unreadCount === 0 && notifications.some((item) => item.isLive) && (
            <AvatarDot
              color="primary"
              className="top-0 ltr:right-0 rtl:left-0"
            />
          )}
        </span>
        {unreadCount > 0 && (
          <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-xs font-bold leading-none text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </PopoverButton>
      <Transition
        enter="transition ease-out"
        enterFrom="opacity-0 translate-y-2"
        enterTo="opacity-100 translate-y-0"
        leave="transition ease-in"
        leaveFrom="opacity-100 translate-y-0"
        leaveTo="opacity-0 translate-y-2"
      >
        <PopoverPanel
          anchor={{ to: "bottom end", gap: 10 }}
          className="z-70 mx-4 flex h-[min(30rem,calc(100vh-6rem))] w-[calc(100vw-2rem)] flex-col rounded-lg border border-gray-150 bg-white shadow-soft dark:border-dark-800 dark:bg-dark-700 dark:shadow-soft-dark sm:m-0 sm:w-96"
        >
          {({ close }: { close: () => void }) => (
            <div className="flex grow flex-col overflow-hidden">
              <div className="rounded-t-lg bg-gray-100 px-4 py-3 dark:bg-dark-800">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900 dark:text-dark-50">
                        Assignment Notifications
                      </h3>
                      {notifications.length > 0 && (
                        <Badge
                          color="primary"
                          className="h-5 rounded-full px-1.5"
                          variant="soft"
                        >
                          {notifications.length}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-gray-500 dark:text-dark-300">
                      {student?.fullName ?? "Student portal"}
                    </p>
                  </div>
                  <Badge
                    variant="soft"
                    color={connectionStatus === "connected" ? "primary" : "neutral"}
                    className="rounded-full"
                  >
                    {statusLabel}
                  </Badge>
                </div>
              </div>

              {notifications.length > 0 ? (
                <div className="custom-scrollbar grow space-y-1 overflow-y-auto overflow-x-hidden p-3">
                  {notifications.map((item) => (
                    <NotificationItem
                      key={item.id}
                      data={item}
                      close={close}
                      remove={(id) =>
                        setNotifications((current) =>
                          current.filter((notification) => notification.id !== id),
                        )
                      }
                    />
                  ))}
                </div>
              ) : (
                <EmptyNotifications connectionStatus={connectionStatus} />
              )}

              {notifications.length > 0 && (
                <div className="shrink-0 overflow-hidden rounded-b-lg bg-gray-100 p-2 dark:bg-dark-800">
                  <Button
                    className="w-full rounded-lg"
                    onClick={() => {
                      setNotifications([]);
                      setUnreadCount(0);
                    }}
                  >
                    <span>Archive all notifications</span>
                  </Button>
                </div>
              )}
            </div>
          )}
        </PopoverPanel>
      </Transition>
    </Popover>
  );
}

function NotificationItem({
  data,
  close,
  remove,
}: {
  data: AssignmentNotification;
  close: () => void;
  remove: (id: string) => void;
}) {
  return (
    <div className="group flex items-center justify-between gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-gray-100 dark:hover:bg-dark-600">
      <Link
        to="/dashboards/student/assignments"
        onClick={close}
        className="flex min-w-0 flex-1 gap-3"
      >
        <Avatar
          size={10}
          initialColor={data.isLive ? "primary" : "info"}
          classNames={{ display: "rounded-lg" }}
        >
          <DocumentTextIcon className="size-4.5" />
        </Avatar>
        <div className="min-w-0">
          <p className="-mt-0.5 truncate font-semibold text-gray-900 dark:text-dark-50">
            {data.title}
          </p>
          <div className="mt-0.5 truncate text-xs text-gray-500 dark:text-dark-300">
            {data.description}
          </div>
          <div className="mt-1 truncate text-xs text-gray-400 dark:text-dark-300">
            {data.time}
          </div>
        </div>
      </Link>
      <Button
        variant="flat"
        isIcon
        onClick={() => remove(data.id)}
        className="size-7 rounded-full opacity-0 group-hover:opacity-100 ltr:-mr-1 rtl:-ml-1"
      >
        <ArchiveBoxXMarkIcon className="size-4" />
      </Button>
    </div>
  );
}

function EmptyNotifications({
  connectionStatus,
}: {
  connectionStatus: ConnectionStatus;
}) {
  return (
    <div className="grid grow place-items-center px-6 text-center">
      <div>
        <div className="mx-auto grid size-14 place-items-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-300">
          {connectionStatus === "connected" ? (
            <BellAlertIcon className="size-7" />
          ) : (
            <ExclamationCircleIcon className="size-7" />
          )}
        </div>
        <p className="mt-4 font-medium text-gray-900 dark:text-dark-50">
          No assignment notifications yet
        </p>
        <p className="mt-1 text-sm text-gray-500 dark:text-dark-300">
          New assignments will appear here as soon as they are posted.
        </p>
      </div>
    </div>
  );
}

function toAssignmentNotification(
  assignment: AssignmentDto,
  isLive: boolean,
): AssignmentNotification {
  return {
    id: `assignment-${assignment.id}`,
    assignmentId: assignment.id,
    title: isLive ? "New assignment posted" : assignment.title,
    description: `${assignment.title} - ${assignment.subjectName} - due ${formatDate(
      assignment.dueDate,
    )}`,
    time: isLive ? "Just now" : `Assigned ${formatDate(assignment.assignedDate)}`,
    isLive,
  };
}

function isAssignmentForStudent(
  assignment: AssignmentDto,
  student: StudentChatStudentDto,
) {
  return (
    assignment.className === student.gradeLevel &&
    (!assignment.sectionId || assignment.sectionId === student.sectionId)
  );
}

function getStoredSelectedStudentId() {
  const value = window.localStorage.getItem(selectedStudentStorageKey);
  const parsed = value ? Number(value) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}
