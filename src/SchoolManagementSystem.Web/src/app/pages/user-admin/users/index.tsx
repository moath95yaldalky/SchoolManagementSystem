import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  PlusIcon,
  PrinterIcon,
  TrashIcon,
  UserPlusIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import {
  Fragment,
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useTranslation } from "react-i18next";

import { Page } from "@/components/shared/Page";
import { Badge, Button, Card, Checkbox, Input, Select, Switch } from "@/components/ui";
import { useAuthContext } from "@/app/contexts/auth/context";
import {
  AdminUserDto,
  createAdminUser,
  deleteAdminUser,
  getAdminRoles,
  getAdminUsers,
  getApiErrorMessage,
  RoleDto,
  updateAdminUser,
} from "@/app/services/schoolApi";

type UserFormState = {
  email: string;
  displayName: string;
  password: string;
  roles: string[];
  isActive: boolean;
};

const emptyUserForm: UserFormState = {
  email: "",
  displayName: "",
  password: "",
  roles: [],
  isActive: true,
};

function hasPermission(permissions: string[], permission: string) {
  return permissions.includes(permission) || permissions.includes("system.admin");
}

function getInitials(name: string) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("");

  return initials.toUpperCase() || "U";
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[character] ?? character;
  });
}

export default function UsersAdmin() {
  const { user } = useAuthContext();
  const { t } = useTranslation();
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [form, setForm] = useState<UserFormState>(emptyUserForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [updatingStatusIds, setUpdatingStatusIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canWriteUsers = hasPermission(user?.permissions ?? [], "users.write");
  const activeRoles = useMemo(() => roles.map((role) => role.name), [roles]);
  const roleFilters = useMemo(() => ["All", ...activeRoles], [activeRoles]);
  const visibleUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((adminUser) => {
      const matchesRole =
        selectedRole === "All" || adminUser.roles.includes(selectedRole);
      const searchableText = [
        adminUser.displayName,
        adminUser.email,
        adminUser.isActive ? t("common.active") : t("common.inactive"),
        ...adminUser.roles,
      ]
        .join(" ")
        .toLowerCase();

      return matchesRole && (!query || searchableText.includes(query));
    });
  }, [search, selectedRole, t, users]);
  const activeUserCount = useMemo(
    () => users.filter((adminUser) => adminUser.isActive).length,
    [users],
  );
  const isExportDisabled = isLoading || visibleUsers.length === 0;

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [usersData, rolesData] = await Promise.all([
        getAdminUsers(),
        getAdminRoles(),
      ]);
      setUsers(usersData);
      setRoles(rolesData);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreateDialog = () => {
    setEditingId(null);
    setForm(emptyUserForm);
    setMessage(null);
    setError(null);
    setIsUserDialogOpen(true);
  };

  const closeUserDialog = () => {
    if (isSaving) {
      return;
    }

    setIsUserDialogOpen(false);
    setEditingId(null);
    setForm(emptyUserForm);
    setError(null);
  };

  const toggleRole = (roleName: string) => {
    setForm((current) => ({
      ...current,
      roles: current.roles.includes(roleName)
        ? current.roles.filter((role) => role !== roleName)
        : [...current.roles, roleName],
    }));
  };

  const startEdit = (selectedUser: AdminUserDto) => {
    setEditingId(selectedUser.id);
    setForm({
      email: selectedUser.email,
      displayName: selectedUser.displayName,
      password: "",
      roles: selectedUser.roles,
      isActive: selectedUser.isActive,
    });
    setMessage(null);
    setError(null);
    setIsUserDialogOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canWriteUsers) {
      setError(t("users.errors.modify"));
      return;
    }

    if (form.roles.length === 0) {
      setError(t("users.errors.selectRole"));
      return;
    }

    if (!editingId && !form.password.trim()) {
      setError(t("users.errors.passwordRequired"));
      return;
    }

    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      if (editingId) {
        await updateAdminUser(editingId, {
          email: form.email.trim(),
          displayName: form.displayName.trim(),
          password: form.password.trim() || undefined,
          roles: form.roles,
          isActive: form.isActive,
        });
        setMessage(t("users.messages.updated"));
      } else {
        await createAdminUser({
          email: form.email.trim(),
          displayName: form.displayName.trim(),
          password: form.password,
          roles: form.roles,
          isActive: form.isActive,
        });
        setMessage(t("users.messages.created"));
      }

      setForm(emptyUserForm);
      setEditingId(null);
      setIsUserDialogOpen(false);
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (selectedUser: AdminUserDto) => {
    if (!canWriteUsers) {
      setError(t("users.errors.delete"));
      return;
    }

    if (!window.confirm(t("users.confirmDelete", { email: selectedUser.email }))) {
      return;
    }

    setError(null);
    setMessage(null);

    try {
      await deleteAdminUser(selectedUser.id);
      setMessage(t("users.messages.deleted"));
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  };

  const handleToggleUserStatus = async (selectedUser: AdminUserDto, isActive: boolean) => {
    if (!canWriteUsers) {
      setError(t("users.errors.modify"));
      return;
    }

    setUpdatingStatusIds((current) => [...current, selectedUser.id]);
    setError(null);
    setMessage(null);

    try {
      await updateAdminUser(selectedUser.id, {
        email: selectedUser.email,
        displayName: selectedUser.displayName,
        roles: selectedUser.roles,
        isActive,
      });
      setUsers((current) =>
        current.map((adminUser) =>
          adminUser.id === selectedUser.id ? { ...adminUser, isActive } : adminUser,
        ),
      );
      setMessage(t("users.messages.statusUpdated"));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setUpdatingStatusIds((current) =>
        current.filter((userId) => userId !== selectedUser.id),
      );
    }
  };

  const handleExportUsers = () => {
    if (isExportDisabled) {
      return;
    }

    const rows = visibleUsers.map((adminUser) => [
      adminUser.displayName,
      adminUser.email,
      adminUser.roles.join("; "),
      adminUser.isActive ? t("common.active") : t("common.inactive"),
    ]);
    const csv = [
      [
        t("users.table.user"),
        t("users.fields.email"),
        t("users.table.roles"),
        t("users.table.status"),
      ],
      ...rows,
    ]
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "school-management-users.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintUsers = () => {
    if (isExportDisabled) {
      return;
    }

    const printWindow = window.open("", "_blank", "width=1024,height=768");

    if (!printWindow) {
      window.print();
      return;
    }

    const bodyRows = visibleUsers
      .map(
        (adminUser) => `
          <tr>
            <td>
              <strong>${escapeHtml(adminUser.displayName)}</strong>
              <span>${escapeHtml(adminUser.email)}</span>
            </td>
            <td>${escapeHtml(adminUser.roles.join(", "))}</td>
            <td>${escapeHtml(adminUser.isActive ? t("common.active") : t("common.inactive"))}</td>
          </tr>
        `,
      )
      .join("");

    printWindow.document.write(`
      <html>
        <head>
          <title>${escapeHtml(t("users.title"))}</title>
          <style>
            body { font-family: Inter, Arial, sans-serif; color: #111827; margin: 32px; }
            h1 { font-size: 24px; margin: 0 0 8px; }
            p { color: #64748b; margin: 0 0 24px; }
            table { width: 100%; border-collapse: collapse; font-size: 13px; }
            th { background: #f1f5f9; color: #475569; text-align: left; text-transform: uppercase; }
            th, td { border: 1px solid #dbe3ef; padding: 12px; vertical-align: top; }
            td span { display: block; color: #64748b; margin-top: 4px; }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(t("users.title"))}</h1>
          <p>${escapeHtml(t("users.printSummary", { count: visibleUsers.length, active: activeUserCount }))}</p>
          <table>
            <thead>
              <tr>
                <th>${escapeHtml(t("users.table.user"))}</th>
                <th>${escapeHtml(t("users.table.roles"))}</th>
                <th>${escapeHtml(t("users.table.status"))}</th>
              </tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <Page title={t("users.title")}>
      <div className="transition-content w-full px-(--margin-x) py-5 lg:py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-gray-500 dark:text-dark-300">
              {t("common.userAdmin")}
            </p>
            <h1 className="mt-1 truncate text-2xl font-semibold text-gray-900 dark:text-dark-50">
              {t("users.title")}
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
            <Button
              color="primary"
              className="h-9 gap-2 rounded-lg px-3"
              onClick={openCreateDialog}
              disabled={!canWriteUsers}
            >
              <PlusIcon className="size-5" />
              <span>{t("users.addUser")}</span>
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

        <div className="mt-5">
          <Card className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-dark-500 dark:bg-dark-700">
            <div className="border-b border-gray-200 p-4 dark:border-dark-500 sm:p-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-gray-900 dark:text-dark-50">
                    {t("users.tableTitle")}
                  </h2>
                  <p className="mt-1 text-xs text-gray-500 dark:text-dark-300">
                    {t("users.shownSummary", {
                      shown: visibleUsers.length,
                      total: users.length,
                    })}
                  </p>
                </div>

                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-end">
                  <Input
                    placeholder={t("common.searchHere")}
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    prefix={<MagnifyingGlassIcon className="size-4.5" />}
                    className="h-10 min-w-0 rounded-lg lg:w-72"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outlined"
                      className="h-10 gap-2 rounded-lg px-3"
                      disabled={isExportDisabled}
                      onClick={handlePrintUsers}
                    >
                      <PrinterIcon className="size-4" />
                      <span>{t("users.print")}</span>
                    </Button>
                    <Button
                      variant="outlined"
                      className="h-10 gap-2 rounded-lg px-3"
                      disabled={isExportDisabled}
                      onClick={handleExportUsers}
                    >
                      <ArrowDownTrayIcon className="size-4 rotate-180" />
                      <span>{t("users.export")}</span>
                    </Button>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {roleFilters.map((roleName) => {
                  const isSelected = selectedRole === roleName;

                  return (
                    <button
                      key={roleName}
                      type="button"
                      className={
                        isSelected
                          ? "rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white shadow-sm shadow-primary-500/20"
                          : "rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:border-primary-300 hover:text-primary-600 dark:border-dark-500 dark:text-dark-200 dark:hover:border-primary-500 dark:hover:text-primary-400"
                      }
                      onClick={() => setSelectedRole(roleName)}
                    >
                      {roleName === "All" ? t("users.all") : roleName}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-3xl text-left">
                <thead className="bg-gray-100 text-xs text-gray-600 uppercase dark:bg-dark-600 dark:text-dark-200">
                  <tr>
                    <th className="w-24 px-4 py-3 font-medium">{t("users.table.stat")}</th>
                    <th className="px-4 py-3 font-medium">{t("users.table.user")}</th>
                    <th className="px-4 py-3 font-medium">{t("users.table.roles")}</th>
                    <th className="px-4 py-3 font-medium">{t("users.table.status")}</th>
                    <th className="px-4 py-3 text-right font-medium">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-dark-500">
                  {visibleUsers.map((adminUser) => (
                    <tr
                      key={adminUser.id}
                      className="bg-white transition-colors hover:bg-gray-50 dark:bg-dark-700 dark:hover:bg-dark-600"
                    >
                      <td className="px-4 py-3">
                        <Switch
                          checked={adminUser.isActive}
                          onChange={(event) =>
                            void handleToggleUserStatus(adminUser, event.target.checked)
                          }
                          disabled={!canWriteUsers || updatingStatusIds.includes(adminUser.id)}
                          aria-label={`${t("users.table.stat")} ${adminUser.displayName}`}
                          title={adminUser.isActive ? t("common.active") : t("common.inactive")}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-sm font-semibold text-primary-600 ring-1 ring-primary-100 dark:bg-primary-500/10 dark:text-primary-300 dark:ring-primary-500/20">
                            {getInitials(adminUser.displayName)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-gray-900 dark:text-dark-50">
                              {adminUser.displayName}
                            </p>
                            <p className="truncate text-xs text-gray-500 dark:text-dark-300">
                              {adminUser.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          {adminUser.roles.map((roleName) => (
                            <Badge
                              key={roleName}
                              color="info"
                              variant="soft"
                              className="rounded-full"
                            >
                              {roleName}
                            </Badge>
                          ))}
                          {adminUser.roles.length === 0 && (
                            <Badge variant="soft" className="rounded-full">
                              {t("common.none")}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          color={adminUser.isActive ? "success" : "warning"}
                          variant="soft"
                          className="rounded-full"
                        >
                          {adminUser.isActive ? t("common.active") : t("common.inactive")}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            isIcon
                            variant="outlined"
                            className="size-8 rounded-lg"
                            onClick={() => startEdit(adminUser)}
                            disabled={!canWriteUsers}
                            title={t("common.edit")}
                          >
                            <PencilSquareIcon className="size-4" />
                          </Button>
                          <Button
                            isIcon
                            color="error"
                            variant="outlined"
                            className="size-8 rounded-lg"
                            onClick={() => void handleDelete(adminUser)}
                            disabled={!canWriteUsers}
                            title={t("common.delete")}
                          >
                            <TrashIcon className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!isLoading && visibleUsers.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-sm text-gray-500 dark:text-dark-300"
                      >
                        {t("users.noUsers")}
                      </td>
                    </tr>
                  )}
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-sm text-gray-500 dark:text-dark-300"
                      >
                        {t("users.loading")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <Transition appear show={isUserDialogOpen} as={Fragment}>
          <Dialog
            as="div"
            className="fixed inset-0 z-100 flex flex-col items-center justify-center overflow-hidden px-4 py-6 sm:px-5"
            onClose={closeUserDialog}
          >
            <TransitionChild
              as="div"
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
              className="absolute inset-0 bg-gray-900/50 transition-opacity dark:bg-black/40"
            />

            <TransitionChild
              as={DialogPanel}
              enter="ease-out duration-300"
              enterFrom="translate-y-4 opacity-0 sm:translate-y-0 sm:scale-95"
              enterTo="translate-y-0 opacity-100 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="translate-y-0 opacity-100 sm:scale-100"
              leaveTo="translate-y-4 opacity-0 sm:translate-y-0 sm:scale-95"
              className="scrollbar-sm relative flex max-h-full w-full max-w-2xl flex-col overflow-y-auto rounded-lg bg-white p-5 shadow-xl transition-all duration-300 dark:bg-dark-700 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400">
                    <UserPlusIcon className="size-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-medium text-gray-900 dark:text-dark-50">
                      {editingId ? t("users.updateUser") : t("users.addUser")}
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-dark-300">
                      {canWriteUsers ? t("users.activeIdentityRecord") : t("common.readOnly")}
                    </p>
                  </div>
                </div>
                <Button
                  isIcon
                  variant="flat"
                  className="size-8 rounded-lg"
                  onClick={closeUserDialog}
                  disabled={isSaving}
                  title={t("common.close")}
                >
                  <XMarkIcon className="size-5" />
                </Button>
              </div>

              <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label={t("users.fields.displayName")}
                    value={form.displayName}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        displayName: event.target.value,
                      }))
                    }
                    disabled={!canWriteUsers}
                    required
                  />
                  <Input
                    label={t("users.fields.email")}
                    type="email"
                    value={form.email}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        email: event.target.value,
                      }))
                    }
                    disabled={!canWriteUsers}
                    required
                  />
                  <Input
                    label={editingId ? t("users.fields.newPassword") : t("users.fields.password")}
                    type="password"
                    value={form.password}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        password: event.target.value,
                      }))
                    }
                    disabled={!canWriteUsers}
                    required={!editingId}
                  />
                  <Select
                    label={t("users.fields.status")}
                    value={form.isActive ? "true" : "false"}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        isActive: event.target.value === "true",
                      }))
                    }
                    disabled={!canWriteUsers}
                    data={[
                      { label: t("common.active"), value: "true" },
                      { label: t("common.inactive"), value: "false" },
                    ]}
                  />
                </div>

                <div>
                  <p className="input-label mb-2">{t("users.fields.roles")}</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {activeRoles.map((roleName) => (
                      <Checkbox
                        key={roleName}
                        label={roleName}
                        checked={form.roles.includes(roleName)}
                        onChange={() => toggleRole(roleName)}
                        disabled={!canWriteUsers}
                      />
                    ))}
                    {activeRoles.length === 0 && (
                      <p className="text-sm text-gray-500 dark:text-dark-300">
                        {t("roles.noRoles")}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                  <Button
                    variant="outlined"
                    className="h-10 rounded-lg px-4"
                    type="button"
                    onClick={closeUserDialog}
                    disabled={isSaving}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button
                    color="primary"
                    className="h-10 gap-2 rounded-lg px-4"
                    type="submit"
                    disabled={!canWriteUsers || isSaving}
                  >
                    <PlusIcon className="size-5" />
                    <span>{editingId ? t("users.saveUser") : t("users.addUser")}</span>
                  </Button>
                </div>
              </form>
            </TransitionChild>
          </Dialog>
        </Transition>
      </div>
    </Page>
  );
}
