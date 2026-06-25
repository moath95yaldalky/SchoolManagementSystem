import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import * as signalR from "@microsoft/signalr";
import {
  ChatBubbleLeftRightIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

import { useAuthContext } from "@/app/contexts/auth/context";
import {
  getStudentChatContext,
  getStudentChatUnreadCount,
  StudentChatNotificationDto,
  StudentChatUnreadCountDto,
} from "@/app/services/schoolApi";
import { PERMISSIONS, hasPermission } from "@/app/security/permissions";
import { JWT_HOST_API } from "@/configs/auth";

type ConnectionStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected";

const selectedStudentStorageKey = "studentChat.currentStudentId";

export function ChatLogButton() {
  const { isAuthenticated, user } = useAuthContext();
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const isChatRoute = location.pathname.startsWith("/dashboards/student-chat");
  const [studentId, setStudentId] = useState<number | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestNotification, setLatestNotification] =
    useState<StudentChatNotificationDto | null>(null);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("disconnected");
  const canUseChat = hasPermission(user, PERMISSIONS.studentChatRead);

  const studentIdRef = useRef<number | null>(null);
  const isChatRouteRef = useRef(false);
  isChatRouteRef.current = isChatRoute;

  useEffect(() => {
    studentIdRef.current = studentId;
  }, [studentId]);

  useEffect(() => {
    const handleCurrentStudentChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ studentId?: number }>;
      const nextStudentId =
        customEvent.detail?.studentId ?? getStoredSelectedStudentId();

      if (nextStudentId) {
        setStudentId(nextStudentId);
      }
    };

    window.addEventListener(
      "student-chat-current-student",
      handleCurrentStudentChange,
    );
    window.addEventListener("storage", handleCurrentStudentChange);

    return () => {
      window.removeEventListener(
        "student-chat-current-student",
        handleCurrentStudentChange,
      );
      window.removeEventListener("storage", handleCurrentStudentChange);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !canUseChat) {
      setStudentId(null);
      setUnreadCount(0);
      setLatestNotification(null);
      setConnectionStatus("disconnected");
      return;
    }

    let isMounted = true;
    let statusRetryTimer: ReturnType<typeof setTimeout> | undefined;

    function scheduleStatusRetry() {
      if (!isMounted || statusRetryTimer) return;

      statusRetryTimer = setTimeout(() => {
        statusRetryTimer = undefined;
        void loadChatStatus();
      }, 3000);
    }

    async function loadChatStatus() {
      try {
        const context = await getStudentChatContext();
        const storedStudentId = getStoredSelectedStudentId();
        const firstStudentId = context.canChooseStudent
          ? context.students.find((student) => student.id === storedStudentId)?.id ??
            context.currentStudentId ??
            context.students[0]?.id ??
            null
          : context.currentStudentId ??
          null;
        if (!isMounted) return;

        setStudentId(firstStudentId);
        if (!firstStudentId) {
          setUnreadCount(0);
          return;
        }

        const unread = await getStudentChatUnreadCount(firstStudentId);
        if (isMounted) {
          setUnreadCount(unread.unreadCount);
        }
      } catch {
        if (isMounted) {
          setStudentId(null);
          setUnreadCount(0);
          scheduleStatusRetry();
        }
      }
    }

    void loadChatStatus();

    return () => {
      isMounted = false;
      if (statusRetryTimer) {
        clearTimeout(statusRetryTimer);
      }
    };
  }, [canUseChat, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || !canUseChat || !studentId) return;

    let isMounted = true;

    async function loadUnreadCount() {
      try {
        const unread = await getStudentChatUnreadCount(studentId!);
        if (isMounted) {
          setUnreadCount(unread.unreadCount);
        }
      } catch {
        if (isMounted) {
          setUnreadCount(0);
        }
      }
    }

    void loadUnreadCount();

    return () => {
      isMounted = false;
    };
  }, [canUseChat, isAuthenticated, studentId]);

  useEffect(() => {
    if (!isAuthenticated || !canUseChat || !studentId) return;

    let isStopped = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${JWT_HOST_API}/hubs/student-chat`, {
        accessTokenFactory: () => window.localStorage.getItem("authToken") ?? "",
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    const handleNotification = (notification: StudentChatNotificationDto) => {
      if (notification.recipientStudentId !== studentIdRef.current) return;

      setLatestNotification(notification);
      setUnreadCount((current) => current + 1);
      if (!isChatRouteRef.current) {
        toast(
          t("studentChat.notifications.newMessage", {
            defaultValue: "New message from {{name}}",
            name: notification.senderStudentName,
          }),
          { description: notification.preview },
        );
      }
    };

    const handleMessageReceived = () => {};

    const handleUnreadCount = (payload: StudentChatUnreadCountDto) => {
      if (payload.studentId === studentIdRef.current) {
        setUnreadCount(payload.unreadCount);
      }
    };

    connection.on("StudentChatNotification", handleNotification);
    connection.on("StudentChatMessageReceived", handleMessageReceived);
    connection.on("StudentChatUnreadCount", handleUnreadCount);
    connection.onreconnecting(() => setConnectionStatus("reconnecting"));
    connection.onreconnected(async () => {
      setConnectionStatus("connected");
      const currentStudentId = studentIdRef.current;
      if (currentStudentId) {
        await connection.invoke("JoinStudentChat", currentStudentId);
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
        await connection.invoke("JoinStudentChat", studentId);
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
      connection.off("StudentChatNotification", handleNotification);
      connection.off("StudentChatMessageReceived", handleMessageReceived);
      connection.off("StudentChatUnreadCount", handleUnreadCount);
      void connection.stop();
    };
  }, [canUseChat, isAuthenticated, studentId, t]);

  if (!canUseChat) {
    return null;
  }

  const title =
    latestNotification && unreadCount > 0
      ? t("studentChat.notifications.newMessage", {
          defaultValue: "New message from {{name}}",
          name: latestNotification.senderStudentName,
        })
      : t("studentChat.title", { defaultValue: "Chat Log" });

  return (
    <button
      type="button"
      onClick={() => navigate("/dashboards/student-chat")}
      title={title}
      className={clsx(
        "relative flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-semibold outline-hidden transition-colors",
        isChatRoute
          ? "border-primary-500 bg-primary-600 text-white shadow-sm shadow-primary-950/20"
          : "border-gray-700 bg-white/5 text-gray-200 hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white",
      )}
    >
      <span className="relative">
        <ChatBubbleLeftRightIcon className="size-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-red-500 ring-2 ring-gray-950" />
        )}
      </span>
      <span className="hidden sm:inline">
        {t("studentChat.title", { defaultValue: "Chat Log" })}
      </span>
      {unreadCount > 0 && (
        <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-xs font-bold leading-none text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
      {connectionStatus === "disconnected" && (
        <ExclamationCircleIcon className="size-4 text-warning-300" />
      )}
    </button>
  );
}

function getStoredSelectedStudentId() {
  const value = window.localStorage.getItem(selectedStudentStorageKey);
  const parsed = value ? Number(value) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}
