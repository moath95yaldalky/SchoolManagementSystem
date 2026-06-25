import { NavigationTree } from "@/@types/navigation";
import { baseNavigationObj } from "../baseNavigation";
import { PERMISSIONS } from "@/app/security/permissions";

const ROOT_USER_ADMIN = "/user-admin";

const path = (root: string, item: string) => `${root}${item}`;

export const userAdmin: NavigationTree = {
  ...baseNavigationObj["userAdmin"],
  type: "root",
  childs: [
    {
      id: "userAdmin.users",
      path: path(ROOT_USER_ADMIN, "/users"),
      type: "item",
      title: "Users",
      transKey: "nav.userAdmin.users",
      icon: "userAdmin.users",
      requiredPermissions: [PERMISSIONS.usersRead],
    },
    {
      id: "userAdmin.roles",
      path: path(ROOT_USER_ADMIN, "/roles"),
      type: "item",
      title: "Roles",
      transKey: "nav.userAdmin.roles",
      icon: "userAdmin.roles",
      requiredPermissions: [PERMISSIONS.rolesRead],
    },
  ],
};
