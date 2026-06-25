import { User } from "@/@types/user";
import { navigation } from ".";
import { studentDashboards } from "./segments/student";
import { NavigationTree } from "@/@types/navigation";
import { PERMISSIONS, hasAnyPermission, hasPermission } from "@/app/security/permissions";

const elevatedRoles = new Set([
  "Super Admin",
  "Admin",
  "Administrator",
  "Registrar",
  "Teacher",
  "Parent/Guardian",
  "Guardian",
  "Accountant",
  "Librarian",
  "Transport Incharge",
  "Auditor",
]);

const portalRoles = new Set([
  "Student",
  "Parent/Guardian",
  "Guardian",
]);

const routePermissionRules: { prefix: string; permissions: string[] }[] = [
  { prefix: "/dashboards/student-chat", permissions: [PERMISSIONS.studentChatRead] },
  { prefix: "/dashboards/student", permissions: [PERMISSIONS.studentPortalRead] },
  { prefix: "/dashboards/home", permissions: [PERMISSIONS.operationsRead] },
  { prefix: "/dashboards/education/admissions", permissions: [PERMISSIONS.admissionsRead] },
  { prefix: "/dashboards/education/students", permissions: [PERMISSIONS.studentsWrite] },
  { prefix: "/dashboards/education/academic", permissions: [PERMISSIONS.academicRead] },
  { prefix: "/dashboards/education/attendance", permissions: [PERMISSIONS.attendanceRead] },
  { prefix: "/dashboards/education/examination", permissions: [PERMISSIONS.examinationsRead] },
  { prefix: "/dashboards/education/assignments", permissions: [PERMISSIONS.assignmentsRead] },
  { prefix: "/dashboards/education/fee", permissions: [PERMISSIONS.feesRead] },
  { prefix: "/dashboards/education/staff", permissions: [PERMISSIONS.staffRead] },
  { prefix: "/dashboards/education/assets", permissions: [PERMISSIONS.assetsRead] },
  { prefix: "/dashboards/education/procurement", permissions: [PERMISSIONS.procurementRead] },
  { prefix: "/dashboards/education/library", permissions: [PERMISSIONS.libraryRead] },
  { prefix: "/dashboards/education/transport", permissions: [PERMISSIONS.transportRead] },
  { prefix: "/dashboards/education/communication", permissions: [PERMISSIONS.communicationsRead] },
  { prefix: "/dashboards/education/notices", permissions: [PERMISSIONS.noticesRead] },
  { prefix: "/dashboards/education/reports", permissions: [PERMISSIONS.reportsRead] },
  { prefix: "/dashboards/education/structure", permissions: [PERMISSIONS.academicRead] },
  { prefix: "/dashboards/education/people", permissions: [PERMISSIONS.studentsWrite] },
  { prefix: "/dashboards/education/learning", permissions: [PERMISSIONS.academicRead, PERMISSIONS.attendanceRead, PERMISSIONS.examinationsRead] },
  { prefix: "/dashboards/education/finance", permissions: [PERMISSIONS.feesRead] },
  { prefix: "/user-admin/users", permissions: [PERMISSIONS.usersRead] },
  { prefix: "/user-admin/roles", permissions: [PERMISSIONS.rolesRead] },
  { prefix: "/settings", permissions: [PERMISSIONS.settingsRead] },
];

export function isStudentOnlyUser(user: User | null | undefined) {
  const roles = user?.roles ?? [];

  return roles.some((role) => portalRoles.has(role)) && !roles.some((role) => elevatedRoles.has(role));
}

export function getNavigationForUser(user: User | null | undefined) {
  const source = isStudentOnlyUser(user) ? [studentDashboards] : navigation;

  return source
    .map((item) => filterNavigationItem(item, user))
    .filter((item): item is NavigationTree => item !== null);
}

export function isStudentAllowedPath(pathname: string) {
  return (
    pathname.startsWith("/dashboards/student") ||
    pathname.startsWith("/dashboards/student-chat")
  );
}

export function isAllowedPathForUser(user: User | null | undefined, pathname: string) {
  if (pathname === "/" || pathname === "") {
    return true;
  }

  const rule = routePermissionRules.find((item) => pathname.startsWith(item.prefix));
  return rule ? hasAnyPermission(user, rule.permissions) : true;
}

export function getFirstAllowedPath(user: User | null | undefined) {
  const navigationForUser = getNavigationForUser(user);
  const navigationPath = findFirstNavigationPath(navigationForUser);

  if (navigationPath) {
    return navigationPath;
  }

  if (hasPermission(user, PERMISSIONS.studentChatRead)) {
    return "/dashboards/student-chat";
  }

  return "/dashboards/home";
}

function filterNavigationItem(
  item: NavigationTree,
  user: User | null | undefined,
): NavigationTree | null {
  const childs = item.childs
    ?.map((child) => filterNavigationItem(child, user))
    .filter((child): child is NavigationTree => child !== null);
  const isAllowed = hasAnyPermission(user, item.requiredPermissions);

  if (item.childs?.length) {
    if (!isAllowed || !childs?.length) {
      return null;
    }

    return {
      ...item,
      childs,
    };
  }

  return isAllowed ? item : null;
}

function findFirstNavigationPath(items: NavigationTree[]): string | null {
  for (const item of items) {
    if (item.path && item.type === "item") {
      return item.path;
    }

    const childPath = item.childs ? findFirstNavigationPath(item.childs) : null;
    if (childPath) {
      return childPath;
    }
  }

  return null;
}
