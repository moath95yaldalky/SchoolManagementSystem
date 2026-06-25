import { User } from "@/@types/user";

export const PERMISSIONS = {
  systemAdmin: "system.admin",
  operationsRead: "operations.read",
  admissionsRead: "admissions.read",
  admissionsWrite: "admissions.write",
  studentsRead: "students.read",
  studentsWrite: "students.write",
  academicRead: "academic.read",
  academicWrite: "academic.write",
  attendanceRead: "attendance.read",
  attendanceWrite: "attendance.write",
  examinationsRead: "examinations.read",
  examinationsWrite: "examinations.write",
  assignmentsRead: "assignments.read",
  assignmentsWrite: "assignments.write",
  feesRead: "fees.read",
  feesWrite: "fees.write",
  staffRead: "staff.read",
  staffWrite: "staff.write",
  libraryRead: "library.read",
  libraryWrite: "library.write",
  assetsRead: "assets.read",
  assetsWrite: "assets.write",
  procurementRead: "procurement.read",
  procurementWrite: "procurement.write",
  transportRead: "transport.read",
  transportWrite: "transport.write",
  communicationsRead: "communications.read",
  communicationsWrite: "communications.write",
  noticesRead: "notices.read",
  noticesWrite: "notices.write",
  reportsRead: "reports.read",
  studentPortalRead: "student-portal.read",
  studentChatRead: "student-chat.read",
  studentChatWrite: "student-chat.write",
  settingsRead: "settings.read",
  settingsWrite: "settings.write",
  telemetryRead: "telemetry.read",
  usersRead: "users.read",
  usersWrite: "users.write",
  rolesRead: "roles.read",
  rolesWrite: "roles.write",
  permissionsAssign: "permissions.assign",
} as const;

export function hasPermission(user: User | null | undefined, permission: string) {
  const permissions = user?.permissions ?? [];

  return (
    permissions.includes(PERMISSIONS.systemAdmin) ||
    permissions.includes(permission)
  );
}

export function hasAnyPermission(
  user: User | null | undefined,
  permissions: readonly string[] | undefined,
) {
  if (!permissions?.length) {
    return true;
  }

  return permissions.some((permission) => hasPermission(user, permission));
}
