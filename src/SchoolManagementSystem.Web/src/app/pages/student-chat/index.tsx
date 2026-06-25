import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import * as signalR from "@microsoft/signalr";
import { toast } from "sonner";
import {
  AdjustmentsHorizontalIcon,
  ArrowLeftIcon,
  BellAlertIcon,
  ChatBubbleLeftEllipsisIcon,
  ChevronDownIcon,
  EllipsisVerticalIcon,
  FaceSmileIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  PhoneIcon,
  UserCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";

import { Page } from "@/components/shared/Page";
import { Badge, Button, Input, Select, Textarea } from "@/components/ui";
import { JWT_HOST_API } from "@/configs/auth";
import {
  getApiErrorMessage,
  getStudentChatAttachmentBlob,
  getStudentChatConversation,
  getStudentChatConversationPeers,
  getStudentChatContext,
  getStudentChatUnreadSummary,
  markStudentChatConversationRead,
  sendStudentChatMessage,
  sendStudentChatMessageWithAttachments,
  SendStudentChatMessagePayload,
  StudentChatAttachmentDto,
  StudentChatMessageDto,
  StudentChatNotificationDto,
  StudentChatStudentDto,
  StudentChatUnreadCountDto,
} from "@/app/services/schoolApi";

type ConnectionStatus = "connecting" | "connected" | "reconnecting" | "disconnected";

const selectedStudentStorageKey = "studentChat.currentStudentId";
const emojiOptions = ["😀", "😁", "😂", "😊", "😍", "😎", "👍", "👏", "🙏", "🎉", "📚", "✅"];

interface ChatAttachment {
  id: string;
  file: File;
  name: string;
  size: number;
}

interface StudentChatPresenceDto {
  studentId: number;
  isOnline: boolean;
}

export default function StudentChatPage() {
  const { t, i18n } = useTranslation();
  const [students, setStudents] = useState<StudentChatStudentDto[]>([]);
  const [currentStudentId, setCurrentStudentId] = useState<number | null>(null);
  const [peerStudentId, setPeerStudentId] = useState<number | null>(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [messages, setMessages] = useState<StudentChatMessageDto[]>([]);
  const [messageBody, setMessageBody] = useState("");
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("disconnected");
  const [unreadCount, setUnreadCount] = useState(0);
  const [peerUnreadCounts, setPeerUnreadCounts] = useState<Record<number, number>>({});
  const [latestNotification, setLatestNotification] = useState<StudentChatNotificationDto | null>(null);
  const [canChooseStudent, setCanChooseStudent] = useState(false);
  const [isLoadingStudents, setIsLoadingStudents] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [relativeNow, setRelativeNow] = useState(() => Date.now());

  const connectionRef = useRef<signalR.HubConnection | null>(null);
  const currentStudentIdRef = useRef<number | null>(null);
  const peerStudentIdRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesViewportRef = useRef<HTMLDivElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    currentStudentIdRef.current = currentStudentId;
  }, [currentStudentId]);

  useEffect(() => {
    peerStudentIdRef.current = peerStudentId;
  }, [peerStudentId]);

  useEffect(() => {
    const timer = window.setInterval(() => setRelativeNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadStudents() {
      try {
        const context = await getStudentChatContext();
        if (!isMounted) return;

        const data = context.students;
        const storedStudentId = getStoredSelectedStudentId();
        const preferredStudentId = context.canChooseStudent
          ? data.find((student) => student.id === storedStudentId)?.id ??
            context.currentStudentId ??
            data[0]?.id ??
            null
          : context.currentStudentId ?? null;

        setCanChooseStudent(context.canChooseStudent);
        setStudents(data);
        setCurrentStudentId((current) => context.canChooseStudent ? current ?? preferredStudentId : preferredStudentId);
        setPeerStudentId((current) => current ?? data.find((student) => student.id !== preferredStudentId)?.id ?? null);
      } catch (error) {
        toast(t("studentChat.errors.loadStudents", { defaultValue: "Unable to load students" }), {
          description: getApiErrorMessage(error),
        });
      } finally {
        if (isMounted) {
          setIsLoadingStudents(false);
        }
      }
    }

    loadStudents();

    return () => {
      isMounted = false;
    };
  }, [t]);

  useEffect(() => {
    if (!currentStudentId) return;

    window.localStorage.setItem(selectedStudentStorageKey, String(currentStudentId));
    window.dispatchEvent(
      new CustomEvent("student-chat-current-student", {
        detail: { studentId: currentStudentId },
      }),
    );
  }, [currentStudentId]);

  useEffect(() => {
    if (!currentStudentId) return;

    let isMounted = true;

    async function loadConversationPeers() {
      try {
        const data = await getStudentChatConversationPeers(currentStudentId!);
        if (isMounted) {
          setStudents(sortStudentsByNewest(data, currentStudentId));
        }
      } catch (error) {
        toast(t("studentChat.errors.sortPeers", { defaultValue: "Unable to sort conversations" }), {
          description: getApiErrorMessage(error),
        });
      }
    }

    void loadConversationPeers();

    return () => {
      isMounted = false;
    };
  }, [currentStudentId, t]);

  useEffect(() => {
    if (!currentStudentId) {
      setPeerUnreadCounts({});
      return;
    }

    let isMounted = true;

    async function loadUnreadSummary() {
      try {
        const summary = await getStudentChatUnreadSummary(currentStudentId!);
        if (!isMounted) return;
        const totalUnread = summary.reduce((total, item) => total + item.unreadCount, 0);

        setPeerUnreadCounts(
          Object.fromEntries(summary.map((item) => [item.peerStudentId, item.unreadCount])),
        );
        setUnreadCount(totalUnread);
      } catch {
        if (isMounted) {
          setPeerUnreadCounts({});
          setUnreadCount(0);
        }
      }
    }

    void loadUnreadSummary();

    return () => {
      isMounted = false;
    };
  }, [currentStudentId]);

  useEffect(() => {
    if (!students.length || !currentStudentId) return;

    if (peerStudentId && peerStudentId !== currentStudentId && students.some((student) => student.id === peerStudentId)) {
      return;
    }

    setPeerStudentId(students.find((student) => student.id !== currentStudentId)?.id ?? null);
  }, [currentStudentId, peerStudentId, students]);

  const activeStudent = useMemo(
    () => students.find((student) => student.id === currentStudentId) ?? null,
    [currentStudentId, students],
  );

  const activePeer = useMemo(
    () => students.find((student) => student.id === peerStudentId) ?? null,
    [peerStudentId, students],
  );

  const filteredPeers = useMemo(() => {
    const term = studentSearch.trim().toLowerCase();
    const filtered = students.filter((student) => {
      if (student.id === currentStudentId) return false;
      if (!term) return true;

      return (
        student.fullName.toLowerCase().includes(term) ||
        student.studentNumber.toLowerCase().includes(term) ||
        student.gradeLevel.toLowerCase().includes(term)
      );
    });

    return sortStudentsByNewest(filtered, currentStudentId);
  }, [currentStudentId, studentSearch, students]);
  const recentPeers = useMemo(() => filteredPeers.slice(0, 5), [filteredPeers]);

  const clearPeerUnread = useCallback((peerId: number) => {
    setPeerUnreadCounts((current) => {
      if (!current[peerId]) return current;

      const next = { ...current };
      delete next[peerId];
      return next;
    });
  }, []);

  const incrementPeerUnread = useCallback((peerId: number) => {
    setPeerUnreadCounts((current) => ({
      ...current,
      [peerId]: (current[peerId] ?? 0) + 1,
    }));
  }, []);

  const updatePeerLastMessage = useCallback((incoming: StudentChatMessageDto) => {
    const activeStudentId = currentStudentIdRef.current;
    if (!activeStudentId) return;

    const peerId = getMessagePeerId(incoming, activeStudentId);
    if (!peerId) return;

    setStudents((current) => sortStudentsByNewest(
      current.map((student) => student.id === peerId
        ? {
            ...student,
            lastMessageAt: incoming.sentAt,
            lastMessagePreview: getMessagePreview(incoming),
          }
        : student),
      activeStudentId,
    ));
  }, []);

  const updateStudentPresence = useCallback((presence: StudentChatPresenceDto) => {
    setStudents((current) =>
      current.map((student) =>
        student.id === presence.studentId
          ? { ...student, isOnline: presence.isOnline }
          : student,
      ),
    );
  }, []);

  const appendMessage = useCallback((incoming: StudentChatMessageDto) => {
    const activeStudentId = currentStudentIdRef.current;
    const activePeerId = peerStudentIdRef.current;
    if (!activeStudentId || !activePeerId) return;

    const belongsToOpenConversation =
      (incoming.senderStudentId === activeStudentId && incoming.recipientStudentId === activePeerId) ||
      (incoming.senderStudentId === activePeerId && incoming.recipientStudentId === activeStudentId);

    if (!belongsToOpenConversation) return;

    setMessages((current) => {
      if (current.some((message) => message.id === incoming.id)) {
        return current;
      }

      return [...current, incoming].sort((left, right) => {
        return new Date(left.sentAt).getTime() - new Date(right.sentAt).getTime();
      });
    });
  }, []);

  const markOpenConversationRead = useCallback(async (studentId: number, peerId: number) => {
    try {
      const connection = connectionRef.current;
      if (connection?.state === signalR.HubConnectionState.Connected) {
        await connection.invoke("MarkConversationRead", { studentId, peerStudentId: peerId });
        clearPeerUnread(peerId);
        return;
      }

      const result = await markStudentChatConversationRead({ studentId, peerStudentId: peerId });
      setUnreadCount(result.unreadCount);
      clearPeerUnread(peerId);
    } catch {
      // Read receipts should not interrupt the chat workflow.
    }
  }, [clearPeerUnread]);

  useEffect(() => {
    if (!currentStudentId || !peerStudentId) {
      setMessages([]);
      setShowScrollDown(false);
      return;
    }

    const activeStudentId = currentStudentId;
    const activePeerId = peerStudentId;
    let isMounted = true;

    async function loadConversation() {
      setIsLoadingHistory(true);
      try {
        const data = await getStudentChatConversation(activeStudentId, activePeerId);
        if (isMounted) {
          setMessages(data);
          setShowScrollDown(false);
          void markOpenConversationRead(activeStudentId, activePeerId);
        }
      } catch (error) {
        toast(t("studentChat.errors.loadConversation", { defaultValue: "Unable to load conversation" }), {
          description: getApiErrorMessage(error),
        });
      } finally {
        if (isMounted) {
          setIsLoadingHistory(false);
        }
      }
    }

    loadConversation();

    return () => {
      isMounted = false;
    };
  }, [currentStudentId, markOpenConversationRead, peerStudentId, t]);

  const handleMessagesScroll = useCallback(() => {
    const viewport = messagesViewportRef.current;
    if (!viewport) return;

    const distanceFromBottom = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
    setShowScrollDown(distanceFromBottom > 160);
  }, []);

  const scrollMessagesToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    const viewport = messagesViewportRef.current;
    if (viewport) {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior });
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior, block: "end" });
    }

    window.setTimeout(() => setShowScrollDown(false), 120);
  }, []);

  useEffect(() => {
    if (!showScrollDown) {
      scrollMessagesToBottom("smooth");
    }
  }, [messages, scrollMessagesToBottom, showScrollDown]);

  useEffect(() => {
    if (!currentStudentId) return;

    let isStopped = false;
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${JWT_HOST_API}/hubs/student-chat`, {
        accessTokenFactory: () => window.localStorage.getItem("authToken") ?? "",
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connectionRef.current = connection;
    setConnectionStatus("connecting");

    const handleSent = (message: StudentChatMessageDto) => {
      updatePeerLastMessage(message);
      appendMessage(message);
    };

    const handleReceived = (message: StudentChatMessageDto) => {
      updatePeerLastMessage(message);
      appendMessage(message);

      const activeStudentId = currentStudentIdRef.current;
      const activePeerId = peerStudentIdRef.current;
      if (message.recipientStudentId === activeStudentId && message.senderStudentId === activePeerId) {
        void markOpenConversationRead(message.recipientStudentId, message.senderStudentId);
      }
    };

    const handleNotification = (notification: StudentChatNotificationDto) => {
      if (notification.recipientStudentId !== currentStudentIdRef.current) return;

      const activePeerId = peerStudentIdRef.current;
      if (notification.senderStudentId !== activePeerId) {
        incrementPeerUnread(notification.senderStudentId);
        setUnreadCount((current) => current + 1);
      }

      setLatestNotification(notification);
      toast(t("studentChat.notifications.newMessage", { defaultValue: "New message from {{name}}", name: notification.senderStudentName }), {
        description: notification.preview,
      });
    };

    const handleUnreadCount = (payload: StudentChatUnreadCountDto) => {
      setUnreadCount(payload.unreadCount);
    };

    const handlePresenceChanged = (payload: StudentChatPresenceDto) => {
      updateStudentPresence(payload);
    };

    connection.on("StudentChatMessageSent", handleSent);
    connection.on("StudentChatMessageReceived", handleReceived);
    connection.on("StudentChatNotification", handleNotification);
    connection.on("StudentChatUnreadCount", handleUnreadCount);
    connection.on("StudentChatPresenceChanged", handlePresenceChanged);
    connection.onreconnecting(() => setConnectionStatus("reconnecting"));
    connection.onreconnected(async () => {
      setConnectionStatus("connected");
      const activeStudentId = currentStudentIdRef.current;
      if (activeStudentId) {
        await connection.invoke("JoinStudentChat", activeStudentId);
      }
    });
    connection.onclose(() => {
      if (!isStopped) {
        setConnectionStatus("disconnected");
      }
    });

    async function start() {
      try {
        await connection.start();
        if (isStopped) return;

        setConnectionStatus("connected");
        await connection.invoke("JoinStudentChat", currentStudentId);
      } catch (error) {
        setConnectionStatus("disconnected");
        toast(t("studentChat.errors.connect", { defaultValue: "Chat connection failed" }), {
          description: getApiErrorMessage(error),
        });
      }
    }

    void start();

    return () => {
      isStopped = true;
      connection.off("StudentChatMessageSent", handleSent);
      connection.off("StudentChatMessageReceived", handleReceived);
      connection.off("StudentChatNotification", handleNotification);
      connection.off("StudentChatUnreadCount", handleUnreadCount);
      connection.off("StudentChatPresenceChanged", handlePresenceChanged);
      if (connectionRef.current === connection) {
        connectionRef.current = null;
      }
      void connection.stop();
    };
  }, [appendMessage, currentStudentId, incrementPeerUnread, markOpenConversationRead, t, updatePeerLastMessage, updateStudentPresence]);

  const handleSend = async (event: FormEvent) => {
    event.preventDefault();

    const body = messageBody.trim();
    if (!currentStudentId || !peerStudentId || !canSendMessage(messageBody, attachments)) return;

    const payload: SendStudentChatMessagePayload = {
      senderStudentId: currentStudentId,
      recipientStudentId: peerStudentId,
      body,
    };

    setIsSending(true);
    try {
      const connection = connectionRef.current;
      const sent = attachments.length > 0
        ? await sendStudentChatMessageWithAttachments({
            senderStudentId: currentStudentId,
            recipientStudentId: peerStudentId,
            body,
            attachments: attachments.map((attachment) => attachment.file),
          })
        : connection?.state === signalR.HubConnectionState.Connected
          ? await connection.invoke<StudentChatMessageDto>("SendMessage", payload)
          : await sendStudentChatMessage(payload);

      appendMessage(sent);
      updatePeerLastMessage(sent);
      setMessageBody("");
      setAttachments([]);
      setIsEmojiPickerOpen(false);
      window.setTimeout(() => scrollMessagesToBottom(), 0);
    } catch (error) {
      toast(t("studentChat.errors.send", { defaultValue: "Unable to send message" }), {
        description: getApiErrorMessage(error),
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleAttachmentChange = (files: FileList | null) => {
    if (!files?.length) return;

    setAttachments((current) => [
      ...current,
      ...Array.from(files).map((file) => ({
        id: `${file.name}-${file.size}-${file.lastModified}-${crypto.randomUUID()}`,
        file,
        name: file.name,
        size: file.size,
      })),
    ]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((current) => current.filter((item) => item.id !== id));
  };

  const insertEmoji = (emoji: string) => {
    setMessageBody((current) => `${current}${emoji}`);
    setIsEmojiPickerOpen(false);
  };

  const openAttachment = async (attachment: StudentChatAttachmentDto) => {
    const attachmentWindow = window.open("", "_blank");
    if (attachmentWindow) {
      attachmentWindow.opener = null;
    }

    try {
      const blob = await getStudentChatAttachmentBlob(attachment.id);
      const fileBlob = blob.type
        ? blob
        : new Blob([blob], { type: attachment.contentType || "application/octet-stream" });
      const url = window.URL.createObjectURL(fileBlob);
      openBlobAttachment(attachmentWindow, attachment, url);
      window.setTimeout(() => window.URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      attachmentWindow?.close();
      toast(t("studentChat.errors.openAttachment", { defaultValue: "Unable to open attachment" }), {
        description: getApiErrorMessage(error),
      });
    }
  };

  const openNotificationConversation = () => {
    if (!latestNotification) return;

    setPeerStudentId(latestNotification.senderStudentId);
    clearPeerUnread(latestNotification.senderStudentId);
    setLatestNotification(null);
  };

  const activePeerOnline = activePeer ? isStudentOnline(activePeer, connectionStatus) : false;

  return (
    <Page title={t("studentChat.title", { defaultValue: "Chat Log" })}>
      <div className="transition-content w-full">
        {latestNotification && (
          <button
            type="button"
            onClick={openNotificationConversation}
            className="mx-(--margin-x) mt-3 flex w-[calc(100%-var(--margin-x)*2)] items-center gap-3 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 text-left text-sm text-primary-900 outline-hidden transition hover:border-primary-300 hover:bg-primary-100 focus-visible:ring-2 focus-visible:ring-primary-500 dark:border-primary-500/30 dark:bg-primary-500/10 dark:text-primary-100 dark:hover:bg-primary-500/15"
          >
            <BellAlertIcon className="size-5 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">
                {t("studentChat.notifications.newMessage", {
                  defaultValue: "New message from {{name}}",
                  name: latestNotification.senderStudentName,
                })}
              </span>
              <span className="block truncate text-primary-700 dark:text-primary-200">
                {latestNotification.preview}
              </span>
            </span>
          </button>
        )}

        <div className="grid h-[calc(100vh-4.5rem)] min-h-[42rem] grid-cols-1 overflow-hidden border-y border-gray-200 bg-white dark:border-dark-500 dark:bg-dark-700 xl:grid-cols-[23rem_minmax(0,1fr)]">
          <aside className="flex min-h-0 flex-col border-b border-gray-200 bg-white dark:border-dark-500 dark:bg-dark-700 xl:border-r xl:border-b-0">
            <div className="flex h-20 shrink-0 items-center justify-between gap-3 border-b border-gray-200 px-5 dark:border-dark-500">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600 dark:bg-primary-500/15 dark:text-primary-300">
                  <ChatBubbleLeftEllipsisIcon className="size-6" />
                </span>
                <div className="min-w-0">
                  <h1 className="truncate text-xl font-semibold text-gray-900 dark:text-dark-50">
                    {t("studentChat.navTitle", { defaultValue: "Chat" })}
                  </h1>
                  <p className="mt-0.5 text-xs font-medium text-gray-500 dark:text-dark-300">
                    {t("studentChat.unread", { defaultValue: "{{count}} unread", count: unreadCount })}
                  </p>
                </div>
              </div>
              <Badge color={connectionColor(connectionStatus)} variant="soft" className="rounded-full px-2.5 py-1 text-xs">
                {connectionLabel(connectionStatus)}
              </Badge>
            </div>

            <div className="shrink-0 px-5 pt-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-dark-300">
                  {t("studentChat.history", { defaultValue: "History" })}
                </p>
                <Button
                  type="button"
                  isIcon
                  variant="flat"
                  className="size-8 rounded-full text-gray-500 hover:bg-gray-100 hover:text-primary-600 dark:text-dark-300 dark:hover:bg-dark-600 dark:hover:text-primary-300"
                  title={t("studentChat.newChat", { defaultValue: "New chat" })}
                >
                  <span className="text-xl leading-none">+</span>
                </Button>
              </div>

              {recentPeers.length > 0 && (
                <div className="mb-4 flex gap-3 overflow-x-auto pb-1">
                {recentPeers.map((student) => {
                  const online = isStudentOnline(student, connectionStatus);

                  return (
                    <button
                      type="button"
                      key={student.id}
                      onClick={() => {
                        setPeerStudentId(student.id);
                        clearPeerUnread(student.id);
                        if (latestNotification?.senderStudentId === student.id) {
                          setLatestNotification(null);
                        }
                      }}
                      className="group flex w-16 shrink-0 flex-col items-center gap-1.5 text-center outline-hidden"
                    >
                      <div
                        className={clsx(
                          "rounded-full p-0.5 transition",
                          student.id === peerStudentId
                            ? "bg-primary-600"
                            : "bg-gray-200 group-hover:bg-primary-200 dark:bg-dark-500 dark:group-hover:bg-primary-500/40",
                        )}
                      >
                        <StudentAvatar name={student.fullName} isOnline={online} showPresence size="lg" />
                      </div>
                      <span className="w-full truncate text-[11px] font-medium text-gray-500 group-hover:text-primary-600 dark:text-dark-300 dark:group-hover:text-primary-300">
                        {student.fullName}
                      </span>
                    </button>
                  );
                })}
                </div>
              )}
              {canChooseStudent && (
                <Select
                  classNames={{ root: "mb-3" }}
                  label={t("studentChat.currentStudent", { defaultValue: "Student" })}
                  value={currentStudentId ?? ""}
                  onChange={(event) => {
                    setCurrentStudentId(event.target.value ? Number(event.target.value) : null);
                    setPeerUnreadCounts({});
                    setLatestNotification(null);
                  }}
                  disabled={isLoadingStudents || students.length === 0}
                  data={students.map((student) => ({ value: student.id, label: student.fullName }))}
                />
              )}

              <div className="flex items-center gap-2">
                <Input
                  classNames={{ root: "min-w-0 flex-1" }}
                  prefix={<MagnifyingGlassIcon className="size-4.5" />}
                  placeholder={t("common.searchHere", { defaultValue: "Search here..." })}
                  value={studentSearch}
                  onChange={(event) => setStudentSearch(event.target.value)}
                />
                <Button
                  type="button"
                  isIcon
                  variant="soft"
                  className="size-11 shrink-0 rounded-xl"
                  title={t("studentChat.filters", { defaultValue: "Filters" })}
                >
                  <AdjustmentsHorizontalIcon className="size-5" />
                </Button>
              </div>
            </div>

            <div className="mt-4 min-h-0 flex-1 space-y-1 overflow-y-auto px-5 pb-5">
              {isLoadingStudents ? (
                <div className="rounded-xl border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500 dark:border-dark-450 dark:text-dark-300">
                  {t("studentChat.loading", { defaultValue: "Loading students" })}
                </div>
              ) : filteredPeers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500 dark:border-dark-450 dark:text-dark-300">
                  {t("studentChat.noStudents", { defaultValue: "No students found" })}
                </div>
              ) : (
                filteredPeers.map((student) => {
                  const unreadForPeer = peerUnreadCounts[student.id] ?? 0;
                  const isLatestSender = latestNotification?.senderStudentId === student.id;
                  const lastMessageTime = student.lastMessageAt
                    ? formatRelativeMessageTime(student.lastMessageAt, relativeNow, i18n.language)
                    : null;
                  const preview = student.lastMessagePreview?.trim();
                  const online = isStudentOnline(student, connectionStatus);

                  return (
                  <button
                    type="button"
                    key={student.id}
                    onClick={() => {
                      setPeerStudentId(student.id);
                      clearPeerUnread(student.id);
                      if (isLatestSender) {
                        setLatestNotification(null);
                      }
                    }}
                    className={clsx(
                      "group flex w-full items-center gap-3 px-3 py-3 text-left outline-hidden transition focus-visible:ring-2 focus-visible:ring-primary-500",
                      student.id === peerStudentId
                        ? "bg-primary-600 text-white shadow-sm"
                        : "hover:bg-gray-100 dark:hover:bg-dark-600",
                    )}
                  >
                    <StudentAvatar name={student.fullName} isOnline={online} showPresence />
                    <span className="min-w-0 flex-1">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className={clsx(
                            "min-w-0 flex-1 truncate font-semibold",
                            student.id === peerStudentId ? "text-white" : "text-gray-900 dark:text-dark-50",
                          )}
                        >
                          {student.fullName}
                        </span>
                        {lastMessageTime && (
                          <span
                            className={clsx(
                              "shrink-0 text-xs font-semibold",
                              student.id === peerStudentId ? "text-primary-100" : "text-gray-400 dark:text-dark-300",
                            )}
                            title={formatAbsoluteMessageTime(student.lastMessageAt!, i18n.language)}
                          >
                            {lastMessageTime}
                          </span>
                        )}
                      </span>
                      <span
                        className={clsx(
                          "mt-1 flex min-w-0 items-center gap-2 text-xs",
                          student.id === peerStudentId ? "text-primary-100" : "text-gray-500 dark:text-dark-300",
                        )}
                        title={preview || undefined}
                      >
                        <span className="min-w-0 truncate">
                        {student.studentNumber} · {student.gradeLevel}
                        </span>
                      </span>
                    </span>
                    {unreadForPeer > 0 ? (
                      <Badge color="primary" variant="filled" className="rounded-full px-2 py-1 text-xs">
                        {unreadForPeer > 99 ? "99+" : unreadForPeer}
                      </Badge>
                    ) : isLatestSender ? (
                      <Badge color="primary" variant="soft" className="rounded-full px-2 py-1 text-xs">
                        {t("studentChat.new", { defaultValue: "New" })}
                      </Badge>
                    ) : null}
                  </button>
                  );
                })
              )}
            </div>
          </aside>

          <section className="flex min-h-0 flex-col bg-white dark:bg-dark-700">
            <div className="flex h-20 shrink-0 items-center justify-between gap-4 border-b border-gray-200 bg-white px-5 dark:border-dark-500 dark:bg-dark-700">
              <div className="flex min-w-0 items-center gap-3">
                <Button
                  type="button"
                  isIcon
                  variant="flat"
                  className="size-10 shrink-0 rounded-full text-primary-600 xl:hidden"
                  title={t("common.back", { defaultValue: "Back" })}
                >
                  <ArrowLeftIcon className="size-6" />
                </Button>
                {activePeer ? (
                  <StudentAvatar name={activePeer.fullName} isOnline={activePeerOnline} showPresence size="lg" />
                ) : (
                  <UserCircleIcon className="size-12 text-gray-400" />
                )}
                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold text-gray-900 dark:text-dark-50">
                    {activePeer?.fullName ?? t("studentChat.noConversation", { defaultValue: "No conversation" })}
                  </h2>
                  {activePeer && (
                    <p className="mt-1 flex min-w-0 items-center gap-2 text-xs text-gray-500 dark:text-dark-300">
                      <span className={clsx("size-2 rounded-full", activePeerOnline ? "bg-primary-600" : "bg-gray-400")} />
                      <span className="min-w-0 truncate">
                        {activePeerOnline
                          ? t("studentChat.lastSeenOnline", { defaultValue: "Online now" })
                          : t("studentChat.lastSeenOffline", { defaultValue: "Last seen recently" })}
                      </span>
                      <span className="hidden">
                      {activePeer.studentNumber} · {activePeer.gradeLevel}
                      </span>
                    </p>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {activeStudent && (
                  <Badge variant="soft" color="info" className="hidden rounded-full px-3 py-1.5 sm:inline-flex">
                    {activeStudent.fullName}
                  </Badge>
                )}
                <Button
                  type="button"
                  isIcon
                  variant="flat"
                  className="size-10 rounded-full text-gray-500 hover:bg-gray-100 hover:text-primary-600 dark:text-dark-300 dark:hover:bg-dark-600 dark:hover:text-primary-300"
                  title={t("studentChat.call", { defaultValue: "Call" })}
                >
                  <PhoneIcon className="size-5" />
                </Button>
                <Button
                  type="button"
                  isIcon
                  variant="flat"
                  className="size-10 rounded-full text-gray-500 hover:bg-gray-100 hover:text-primary-600 dark:text-dark-300 dark:hover:bg-dark-600 dark:hover:text-primary-300"
                  title={t("common.search", { defaultValue: "Search" })}
                >
                  <MagnifyingGlassIcon className="size-5" />
                </Button>
                <Button
                  type="button"
                  isIcon
                  variant="flat"
                  className="size-10 rounded-full text-gray-500 hover:bg-gray-100 hover:text-primary-600 dark:text-dark-300 dark:hover:bg-dark-600 dark:hover:text-primary-300"
                  title={t("studentChat.actions", { defaultValue: "Actions" })}
                >
                  <EllipsisVerticalIcon className="size-5" />
                </Button>
              </div>
            </div>

            <div className="relative min-h-0 flex-1">
              <div
                ref={messagesViewportRef}
                onScroll={handleMessagesScroll}
                className="h-full overflow-y-auto bg-white px-5 py-6 dark:bg-dark-700 lg:px-8"
              >
              {isLoadingHistory ? (
                <div className="flex h-full min-h-[18rem] items-center justify-center text-sm text-gray-500 dark:text-dark-300">
                  {t("studentChat.loadingConversation", { defaultValue: "Loading conversation" })}
                </div>
              ) : messages.length === 0 ? (
                <div className="flex h-full min-h-[18rem] items-center justify-center">
                  <span className="rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-gray-600 shadow-sm dark:bg-dark-700 dark:text-dark-200">
                    {activePeer
                      ? t("studentChat.noMessages", { defaultValue: "No messages yet" })
                      : t("studentChat.selectChat", { defaultValue: "Select Chat To Start Messaging" })}
                  </span>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((message) => {
                    const isMine = message.senderStudentId === currentStudentId;
                    return (
                      <div
                        key={message.id}
                        className={clsx("flex items-end gap-3", isMine ? "justify-end" : "justify-start")}
                      >
                        {!isMine && (
                          <StudentAvatar name={message.senderStudentName} isOnline={activePeerOnline} size="lg" />
                        )}
                        <div
                          className={clsx(
                            "max-w-[min(40rem,82%)] px-4 py-3 shadow-sm",
                            isMine
                              ? "rounded-[1.35rem] rounded-br-sm bg-primary-600 text-white"
                              : "rounded-[1.35rem] rounded-bl-sm bg-gray-100 text-gray-900 dark:bg-dark-600 dark:text-dark-50",
                          )}
                        >
                          <div className={clsx("mb-1 text-xs font-medium", isMine ? "text-primary-100" : "text-gray-500 dark:text-dark-300")}>
                            {isMine ? t("studentChat.you", { defaultValue: "You" }) : message.senderStudentName}
                          </div>
                          {message.body && (
                            <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.body}</p>
                          )}
                          {message.attachments?.length > 0 && (
                            <div className={clsx("mt-2 space-y-1.5", !message.body && "mt-0")}>
                              {message.attachments.map((attachment) => (
                                <button
                                  type="button"
                                  key={attachment.id}
                                  onClick={() => void openAttachment(attachment)}
                                  className={clsx(
                                    "flex w-full min-w-0 items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium outline-hidden transition focus-visible:ring-2",
                                    isMine
                                      ? "bg-white/15 text-white hover:bg-white/25 focus-visible:ring-white/70"
                                      : "border border-gray-200 bg-gray-50 text-gray-700 hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700 focus-visible:ring-primary-500 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-100 dark:hover:border-primary-500/40 dark:hover:bg-primary-500/10 dark:hover:text-primary-200",
                                  )}
                                >
                                  <PaperClipIcon className="size-4 shrink-0" />
                                  <span className="min-w-0 flex-1 truncate">{attachment.fileName}</span>
                                  <span className={clsx("shrink-0", isMine ? "text-primary-100" : "text-gray-400 dark:text-dark-300")}>
                                    {formatFileSize(attachment.size)}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                          <div
                            className={clsx("mt-2 text-right text-xs", isMine ? "text-primary-100" : "text-gray-400 dark:text-dark-300")}
                            title={formatAbsoluteMessageTime(message.sentAt, i18n.language)}
                          >
                            {formatRelativeMessageTime(message.sentAt, relativeNow, i18n.language)}
                          </div>
                        </div>
                        {isMine && activeStudent && (
                          <StudentAvatar name={activeStudent.fullName} isOnline={true} size="lg" />
                        )}
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
              </div>
              {showScrollDown && messages.length > 0 && (
                <Button
                  type="button"
                  color="primary"
                  className="absolute bottom-4 right-5 z-10 gap-2 rounded-full px-4 py-2 shadow-lg"
                  onClick={() => scrollMessagesToBottom()}
                >
                  <ChevronDownIcon className="size-4" />
                  <span>{t("studentChat.scrollDown", { defaultValue: "Scroll down" })}</span>
                </Button>
              )}
            </div>

            <form onSubmit={handleSend} className="shrink-0 border-t border-gray-200 bg-white px-5 py-3 dark:border-dark-500 dark:bg-dark-700 lg:px-8">
              <div className="flex items-end gap-3">
                <div className="min-w-0 flex-1">
                  <div className="relative">
                    <Textarea
                      className="min-h-14 resize-none rounded-none border-0 bg-transparent px-12 py-4 pr-24 shadow-none ring-0 placeholder:text-gray-400 focus:border-0 focus:ring-0 dark:bg-transparent"
                      placeholder={t("studentChat.messagePlaceholder", { defaultValue: "Write a message..." })}
                      value={messageBody}
                      onChange={(event) => setMessageBody(event.target.value)}
                      disabled={!activeStudent || !activePeer || isSending}
                    />
                    <div className="absolute bottom-2 left-0 flex items-center">
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(event) => handleAttachmentChange(event.target.files)}
                      />
                      <Button
                        type="button"
                        isIcon
                        variant="flat"
                        className="size-10 rounded-full text-gray-500 hover:bg-gray-100 hover:text-primary-600 dark:text-dark-300 dark:hover:bg-dark-600 dark:hover:text-primary-300"
                        title={t("studentChat.attach", { defaultValue: "Attach file" })}
                        disabled={!activeStudent || !activePeer || isSending}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <PaperClipIcon className="size-5" />
                      </Button>
                    </div>
                    <Button
                      type="button"
                      isIcon
                      variant="flat"
                      className="absolute right-0 bottom-2 size-10 rounded-full text-gray-500 hover:bg-gray-100 hover:text-primary-600 dark:text-dark-300 dark:hover:bg-dark-600 dark:hover:text-primary-300"
                      title={t("studentChat.emoji", { defaultValue: "Emoji" })}
                      disabled={!activeStudent || !activePeer || isSending}
                      onClick={() => setIsEmojiPickerOpen((current) => !current)}
                    >
                      <FaceSmileIcon className="size-5" />
                    </Button>
                    {isEmojiPickerOpen && (
                      <div className="absolute bottom-14 right-0 z-10 grid w-44 grid-cols-6 gap-1 rounded-xl border border-gray-200 bg-white p-2 shadow-lg dark:border-dark-500 dark:bg-dark-700">
                        {emojiOptions.map((emoji) => (
                          <button
                            type="button"
                            key={emoji}
                            className="flex size-7 items-center justify-center rounded-lg text-base hover:bg-gray-100 focus:bg-gray-100 dark:hover:bg-dark-600 dark:focus:bg-dark-600"
                            onClick={() => insertEmoji(emoji)}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {attachments.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {attachments.map((attachment) => (
                        <span
                          key={attachment.id}
                          className="inline-flex max-w-full items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 dark:border-dark-500 dark:bg-dark-600 dark:text-dark-100"
                        >
                          <PaperClipIcon className="size-4 shrink-0" />
                          <span className="truncate">
                            {attachment.name} · {formatFileSize(attachment.size)}
                          </span>
                          <button
                            type="button"
                            className="rounded-full p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-dark-500 dark:hover:text-dark-50"
                            title={t("studentChat.removeAttachment", { defaultValue: "Remove attachment" })}
                            onClick={() => removeAttachment(attachment.id)}
                          >
                            <XMarkIcon className="size-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <Button
                  type="submit"
                  color="primary"
                  isIcon
                  className="mb-1 size-12 shrink-0 rounded-full"
                  disabled={!activeStudent || !activePeer || isSending || !canSendMessage(messageBody, attachments)}
                  title={isSending ? t("studentChat.sending", { defaultValue: "Sending" }) : t("studentChat.send", { defaultValue: "Send" })}
                >
                  <PaperAirplaneIcon className="size-5" />
                </Button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </Page>
  );
}

function sortStudentsByNewest(students: StudentChatStudentDto[], currentStudentId: number | null) {
  return [...students].sort((left, right) => {
    if (currentStudentId) {
      if (left.id === currentStudentId && right.id !== currentStudentId) return 1;
      if (right.id === currentStudentId && left.id !== currentStudentId) return -1;
    }

    const messageDelta = getLastMessageTime(right) - getLastMessageTime(left);
    if (messageDelta !== 0) return messageDelta;

    return left.fullName.localeCompare(right.fullName);
  });
}

function getLastMessageTime(student: StudentChatStudentDto) {
  if (!student.lastMessageAt) return 0;

  const value = new Date(student.lastMessageAt).getTime();
  return Number.isFinite(value) ? value : 0;
}

function getMessagePeerId(message: StudentChatMessageDto, currentStudentId: number) {
  if (message.senderStudentId === currentStudentId) return message.recipientStudentId;
  if (message.recipientStudentId === currentStudentId) return message.senderStudentId;
  return null;
}

function getMessagePreview(message: StudentChatMessageDto) {
  const body = message.body.trim();
  if (body) return body.length <= 120 ? body : `${body.slice(0, 117)}...`;

  const attachment = message.attachments?.[0];
  return attachment ? `Attachment: ${attachment.fileName}` : "Attachment";
}

function StudentAvatar({
  name,
  isOnline = false,
  showPresence = false,
  size = "md",
}: {
  name: string;
  isOnline?: boolean;
  showPresence?: boolean;
  size?: "md" | "lg";
}) {
  return (
    <div className={clsx("relative shrink-0", size === "lg" ? "size-12" : "size-10")}>
      <div
        className={clsx(
          "flex size-full items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-700 dark:bg-primary-500/15 dark:text-primary-200",
          size === "lg" ? "text-base" : "text-sm",
        )}
      >
        {name
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0]?.toUpperCase())
          .join("")}
      </div>
      {showPresence && (
        <span
          className={clsx(
            "absolute right-0 bottom-0 rounded-full border-2 border-white dark:border-dark-700",
            size === "lg" ? "size-3.5" : "size-3",
            isOnline ? "bg-primary-600" : "bg-gray-400 dark:bg-gray-500",
          )}
        />
      )}
    </div>
  );
}

function getStoredSelectedStudentId() {
  const value = window.localStorage.getItem(selectedStudentStorageKey);
  const parsed = value ? Number(value) : NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function formatRelativeMessageTime(value: string, now: number, locale?: string) {
  const sentAt = new Date(value).getTime();
  if (!Number.isFinite(sentAt)) return "";

  const elapsedSeconds = Math.max(0, Math.floor((now - sentAt) / 1000));
  if (elapsedSeconds < 45) return locale?.startsWith("ar") ? "الآن" : "just now";

  const formatter = new Intl.RelativeTimeFormat(locale || undefined, { numeric: "always" });
  if (elapsedSeconds < 90) return formatter.format(-1, "minute");
  if (elapsedSeconds < 45 * 60) return formatter.format(-Math.round(elapsedSeconds / 60), "minute");
  if (elapsedSeconds < 90 * 60) return formatter.format(-1, "hour");
  if (elapsedSeconds < 22 * 60 * 60) return formatter.format(-Math.round(elapsedSeconds / 3600), "hour");
  if (elapsedSeconds < 36 * 60 * 60) return formatter.format(-1, "day");
  if (elapsedSeconds < 25 * 24 * 60 * 60) return formatter.format(-Math.round(elapsedSeconds / 86400), "day");
  if (elapsedSeconds < 45 * 24 * 60 * 60) return formatter.format(-1, "month");
  if (elapsedSeconds < 345 * 24 * 60 * 60) return formatter.format(-Math.round(elapsedSeconds / 2592000), "month");
  if (elapsedSeconds < 545 * 24 * 60 * 60) return formatter.format(-1, "year");

  return formatter.format(-Math.round(elapsedSeconds / 31536000), "year");
}

function formatAbsoluteMessageTime(value: string, locale?: string) {
  return new Intl.DateTimeFormat(locale || undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function connectionLabel(status: ConnectionStatus) {
  switch (status) {
    case "connected":
      return "SignalR online";
    case "connecting":
      return "Connecting";
    case "reconnecting":
      return "Reconnecting";
    default:
      return "Offline";
  }
}

function connectionColor(status: ConnectionStatus) {
  switch (status) {
    case "connected":
      return "primary";
    case "connecting":
      return "info";
    case "reconnecting":
      return "warning";
    default:
      return "neutral";
  }
}

function isStudentOnline(student: StudentChatStudentDto, connectionStatus: ConnectionStatus) {
  return connectionStatus === "connected" && student.isOnline;
}

function canSendMessage(messageBody: string, attachments: ChatAttachment[]) {
  return messageBody.trim().length > 0 || attachments.length > 0;
}

function openBlobAttachment(
  attachmentWindow: Window | null,
  attachment: StudentChatAttachmentDto,
  url: string,
) {
  if (!attachmentWindow) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }

  attachmentWindow.document.title = attachment.fileName;

  if (attachment.contentType.startsWith("image/")) {
    attachmentWindow.document.body.replaceChildren();
    attachmentWindow.document.body.style.margin = "0";
    attachmentWindow.document.body.style.background = "#0f172a";

    const image = attachmentWindow.document.createElement("img");
    image.src = url;
    image.alt = attachment.fileName;
    image.style.display = "block";
    image.style.width = "100vw";
    image.style.height = "100vh";
    image.style.objectFit = "contain";
    attachmentWindow.document.body.append(image);
    return;
  }

  if (attachment.contentType === "application/pdf" || attachment.contentType.startsWith("text/")) {
    attachmentWindow.document.body.replaceChildren();
    attachmentWindow.document.body.style.margin = "0";

    const frame = attachmentWindow.document.createElement("iframe");
    frame.src = url;
    frame.title = attachment.fileName;
    frame.style.width = "100vw";
    frame.style.height = "100vh";
    frame.style.border = "0";
    attachmentWindow.document.body.append(frame);
    return;
  }

  attachmentWindow.location.href = url;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;

  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) return `${kilobytes.toFixed(1)} KB`;

  return `${(kilobytes / 1024).toFixed(1)} MB`;
}
