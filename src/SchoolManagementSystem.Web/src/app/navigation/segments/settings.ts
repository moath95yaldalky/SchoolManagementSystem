import { NavigationTree } from "@/@types/navigation";
import { PERMISSIONS } from "@/app/security/permissions";

export const settings: NavigationTree = {
  id: "settings",
  type: "item",
  path: "/settings",
  title: "Settings",
  transKey: "nav.settings.settings",
  icon: "settings",
  requiredPermissions: [PERMISSIONS.settingsRead],
  childs: [
    {
      id: "general",
      type: "item",
      path: "/settings/general",
      title: "General",
      transKey: "nav.settings.general",
      icon: "settings.general",
      requiredPermissions: [PERMISSIONS.settingsRead],
    },
    {
      id: "appearance",
      type: "item",
      path: "/settings/appearance",
      title: "Appearance",
      transKey: "nav.settings.appearance",
      icon: "settings.appearance",
      requiredPermissions: [PERMISSIONS.settingsRead],
    },
  ],
};
