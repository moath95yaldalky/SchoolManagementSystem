import { NavigationTree } from "@/@types/navigation";
import { baseNavigationObj } from "../baseNavigation";
import { PERMISSIONS } from "@/app/security/permissions";

const ROOT_STUDENT = "/dashboards/student";

const path = (item: string) => `${ROOT_STUDENT}${item}`;

export const studentDashboards: NavigationTree = {
  ...baseNavigationObj["dashboards"],
  type: "root",
  childs: [
    {
      id: "student.dashboard",
      path: path("/dashboard"),
      type: "item",
      title: "Dashboard",
      transKey: "nav.student.dashboard",
      icon: "student.dashboard",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
    {
      id: "student.profile",
      path: path("/profile"),
      type: "item",
      title: "My Profile",
      transKey: "nav.student.profile",
      icon: "student.profile",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
    {
      id: "student.classes",
      path: path("/classes"),
      type: "item",
      title: "My Classes & Timetable",
      transKey: "nav.student.classes",
      icon: "student.classes",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
    {
      id: "student.attendance",
      path: path("/attendance"),
      type: "item",
      title: "Attendance Tracking",
      transKey: "nav.student.attendance",
      icon: "student.attendance",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
    {
      id: "student.assignments",
      path: path("/assignments"),
      type: "item",
      title: "Homework / Assignments",
      transKey: "nav.student.assignments",
      icon: "student.assignments",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
    {
      id: "student.exams",
      path: path("/exams"),
      type: "item",
      title: "Exams & Results",
      transKey: "nav.student.exams",
      icon: "student.exams",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
    {
      id: "student.fees",
      path: path("/fees"),
      type: "item",
      title: "Fee Status & Payments",
      transKey: "nav.student.fees",
      icon: "student.fees",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
    {
      id: "student.library",
      path: path("/library"),
      type: "item",
      title: "Library Services",
      transKey: "nav.student.library",
      icon: "student.library",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
    {
      id: "student.transport",
      path: path("/transport"),
      type: "item",
      title: "Transport Info",
      transKey: "nav.student.transport",
      icon: "student.transport",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
    {
      id: "student.notices",
      path: path("/notices"),
      type: "item",
      title: "Notices & Events",
      transKey: "nav.student.notices",
      icon: "student.notices",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
    {
      id: "student.documents",
      path: path("/documents"),
      type: "item",
      title: "Documents & Certificates",
      transKey: "nav.student.documents",
      icon: "student.documents",
      requiredPermissions: [PERMISSIONS.studentPortalRead],
    },
  ],
};
