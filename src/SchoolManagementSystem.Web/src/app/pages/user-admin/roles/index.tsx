import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import {
  ArrowPathIcon,
  LockClosedIcon,
  PencilSquareIcon,
  PlusIcon,
  ShieldCheckIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { Fragment, FormEvent, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Page } from "@/components/shared/Page";
import { Badge, Button, Card, Checkbox, Input } from "@/components/ui";
import { useAuthContext } from "@/app/contexts/auth/context";
import {
  createAdminRole,
  deleteAdminRole,
  getAdminRoles,
  getApiErrorMessage,
  getPermissionCatalog,
  PermissionDto,
  RoleDto,
  updateAdminRole,
} from "@/app/services/schoolApi";

type RoleFormState = {
  name: string;
  description: string;
  permissions: string[];
};

const emptyRoleForm: RoleFormState = {
  name: "",
  description: "",
  permissions: [],
};

function hasPermission(permissions: string[], permission: string) {
  return permissions.includes(permission) || permissions.includes("system.admin");
}

export default function RolesAdmin() {
  const { user } = useAuthContext();
  const { t } = useTranslation();
  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [permissions, setPermissions] = useState<PermissionDto[]>([]);
  const [form, setForm] = useState<RoleFormState>(emptyRoleForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const userPermissions = user?.permissions ?? [];
  const canWriteRoles = hasPermission(userPermissions, "roles.write");
  const canAssignPermissions = hasPermission(userPermissions, "permissions.assign");
  const canMaintainRoles = canWriteRoles && canAssignPermissions;
  const editingRole = roles.find((role) => role.id === editingId);
  const canEditCurrentRole = canMaintainRoles && !editingRole?.isProtected;
  const selectedPermissionCount = form.permissions.length;

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [rolesData, permissionsData] = await Promise.all([
        getAdminRoles(),
        canAssignPermissions ? getPermissionCatalog() : Promise.resolve([]),
      ]);
      setRoles(rolesData);
      setPermissions(permissionsData);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, [canAssignPermissions]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreateDialog = () => {
    setEditingId(null);
    setForm(emptyRoleForm);
    setMessage(null);
    setError(null);
    setIsRoleDialogOpen(true);
  };

  const closeRoleDialog = () => {
    if (isSaving) {
      return;
    }

    setIsRoleDialogOpen(false);
    setEditingId(null);
    setForm(emptyRoleForm);
    setError(null);
  };

  const togglePermission = (permissionKey: string) => {
    setForm((current) => ({
      ...current,
      permissions: current.permissions.includes(permissionKey)
        ? current.permissions.filter((permission) => permission !== permissionKey)
        : [...current.permissions, permissionKey],
    }));
  };

  const startEdit = (role: RoleDto) => {
    if (role.isProtected) {
      setError(t("roles.errors.protected"));
      return;
    }

    setEditingId(role.id);
    setForm({
      name: role.name,
      description: role.description ?? "",
      permissions: role.permissions,
    });
    setMessage(null);
    setError(null);
    setIsRoleDialogOpen(true);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canMaintainRoles) {
      setError(t("roles.errors.modify"));
      return;
    }

    if (editingRole?.isProtected) {
      setError(t("roles.errors.protected"));
      return;
    }

    setIsSaving(true);
    setError(null);
    setMessage(null);

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        permissions: form.permissions,
      };

      if (editingId) {
        await updateAdminRole(editingId, payload);
        setMessage(t("roles.messages.updated"));
      } else {
        await createAdminRole(payload);
        setMessage(t("roles.messages.created"));
      }

      setForm(emptyRoleForm);
      setEditingId(null);
      setIsRoleDialogOpen(false);
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (role: RoleDto) => {
    if (!canWriteRoles) {
      setError(t("roles.errors.delete"));
      return;
    }

    if (role.isProtected) {
      setError(t("roles.errors.protected"));
      return;
    }

    if (!window.confirm(t("roles.confirmDelete", { name: role.name }))) {
      return;
    }

    setError(null);
    setMessage(null);

    try {
      await deleteAdminRole(role.id);
      setMessage(t("roles.messages.deleted"));
      await load();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    }
  };

  return (
    <Page title={t("roles.title")}>
      <div className="transition-content w-full px-(--margin-x) py-5 lg:py-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-gray-500 dark:text-dark-300">
              {t("common.userAdmin")}
            </p>
            <h1 className="mt-1 truncate text-2xl font-semibold text-gray-900 dark:text-dark-50">
              {t("roles.title")}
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
              disabled={!canMaintainRoles}
            >
              <PlusIcon className="size-5" />
              <span>{t("roles.addRole")}</span>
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
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-100 text-xs text-gray-600 uppercase dark:bg-dark-700 dark:text-dark-200">
                  <tr>
                    <th className="px-4 py-3 font-medium">{t("roles.table.role")}</th>
                    <th className="px-4 py-3 font-medium">{t("roles.table.permissions")}</th>
                    <th className="px-4 py-3 font-medium">{t("roles.table.users")}</th>
                    <th className="px-4 py-3 text-right font-medium">{t("common.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-dark-500">
                  {roles.map((role) => (
                    <tr key={role.id} className="bg-white dark:bg-dark-700">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 dark:text-dark-50">
                          {role.name}
                        </p>
                        <div className="mt-1 flex max-w-xs flex-wrap items-center gap-2">
                          <p className="truncate text-xs text-gray-500 dark:text-dark-300">
                            {role.description ?? t("common.noDescription")}
                          </p>
                          {role.isProtected && (
                            <Badge variant="soft" className="rounded-full">
                              <LockClosedIcon className="mr-1 size-3" />
                              {t("roles.protected")}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex max-w-xl flex-wrap gap-1.5">
                          {role.permissions.map((permission) => (
                            <Badge
                              key={permission}
                              color="info"
                              variant="soft"
                              className="rounded-full"
                            >
                              {permission}
                            </Badge>
                          ))}
                          {role.permissions.length === 0 && (
                            <Badge variant="soft" className="rounded-full">
                              {t("common.none")}
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-dark-100">
                        {role.userCount}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            isIcon
                            variant="outlined"
                            className="size-8 rounded-lg"
                            onClick={() => startEdit(role)}
                            disabled={!canMaintainRoles || role.isProtected}
                            title={role.isProtected ? t("roles.errors.protected") : t("common.edit")}
                          >
                            <PencilSquareIcon className="size-4" />
                          </Button>
                          <Button
                            isIcon
                            color="error"
                            variant="outlined"
                            className="size-8 rounded-lg"
                            onClick={() => void handleDelete(role)}
                            disabled={!canWriteRoles || role.isProtected}
                            title={role.isProtected ? t("roles.errors.protected") : t("common.delete")}
                          >
                            <TrashIcon className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!isLoading && roles.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-sm text-gray-500 dark:text-dark-300"
                      >
                        {t("roles.noRoles")}
                      </td>
                    </tr>
                  )}
                  {isLoading && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-8 text-center text-sm text-gray-500 dark:text-dark-300"
                      >
                        {t("roles.loading")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <Transition appear show={isRoleDialogOpen} as={Fragment}>
          <Dialog
            as="div"
            className="fixed inset-0 z-100 flex flex-col items-center justify-center overflow-hidden px-4 py-6 sm:px-5"
            onClose={closeRoleDialog}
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
              className="scrollbar-sm relative flex max-h-full w-full max-w-3xl flex-col overflow-y-auto rounded-lg bg-white p-5 shadow-xl transition-all duration-300 dark:bg-dark-700 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary-50 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400">
                    <ShieldCheckIcon className="size-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-medium text-gray-900 dark:text-dark-50">
                      {editingId ? t("roles.updateRole") : t("roles.addRole")}
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-dark-300">
                      {canEditCurrentRole ? t("roles.permissionClaimSet") : t("common.readOnly")}
                    </p>
                  </div>
                </div>
                <Button
                  isIcon
                  variant="flat"
                  className="size-8 rounded-lg"
                  onClick={closeRoleDialog}
                  disabled={isSaving}
                  title={t("common.close")}
                >
                  <XMarkIcon className="size-5" />
                </Button>
              </div>

              <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label={t("roles.fields.name")}
                    value={form.name}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    disabled={!canEditCurrentRole}
                    required
                  />
                  <Input
                    component="textarea"
                    label={t("roles.fields.description")}
                    value={form.description}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                    classNames={{ input: "min-h-20 resize-y py-2" }}
                    disabled={!canEditCurrentRole}
                  />
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="input-label">{t("roles.fields.permissions")}</p>
                    <Badge color="info" variant="soft" className="rounded-full">
                      {t("roles.selectedPermissions", { count: selectedPermissionCount })}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {permissions.map((permission) => (
                      <Checkbox
                        key={permission.key}
                        label={
                          <span className="min-w-0">
                            <span className="block text-sm font-medium text-gray-800 dark:text-dark-100">
                              {permission.name}
                            </span>
                            <span className="mt-0.5 block text-xs text-gray-500 dark:text-dark-300">
                              {permission.key}
                            </span>
                          </span>
                        }
                        checked={form.permissions.includes(permission.key)}
                        onChange={() => togglePermission(permission.key)}
                        disabled={!canEditCurrentRole}
                        classNames={{
                          label:
                            "w-full items-start rounded-lg border border-gray-200 p-3 dark:border-dark-500",
                        }}
                      />
                    ))}
                    {permissions.length === 0 && (
                      <p className="text-sm text-gray-500 dark:text-dark-300">
                        {t("roles.noPermissionCatalog")}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                  <Button
                    variant="outlined"
                    className="h-10 rounded-lg px-4"
                    type="button"
                    onClick={closeRoleDialog}
                    disabled={isSaving}
                  >
                    {t("common.cancel")}
                  </Button>
                  <Button
                    color="primary"
                    className="h-10 gap-2 rounded-lg px-4"
                    type="submit"
                    disabled={!canEditCurrentRole || isSaving}
                  >
                    <PlusIcon className="size-5" />
                    <span>{editingId ? t("roles.saveRole") : t("roles.addRole")}</span>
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
