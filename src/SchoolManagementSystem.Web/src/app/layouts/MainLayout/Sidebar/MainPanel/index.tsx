// Import Dependencies
import { Link } from "react-router";
import clsx from "clsx";
import { SetStateAction, Dispatch } from "react";

// Local Imports
import Logo from "@/assets/appLogo.svg?react";
import { Menu } from "./Menu";
import { Item } from "./Menu/item";
import { Profile } from "../../Profile";
import { useThemeContext } from "@/app/contexts/theme/context";
import { useAuthContext } from "@/app/contexts/auth/context";
import { settings } from "@/app/navigation/segments/settings";
import { PERMISSIONS, hasPermission } from "@/app/security/permissions";
import { NavigationTree } from "@/@types/navigation";
import { SegmentPath } from "..";

// ----------------------------------------------------------------------

// Define Prop Types
interface MainPanelProps {
  nav: NavigationTree[];
  setActiveSegmentPath?: Dispatch<SetStateAction<SegmentPath>>;
  activeSegmentPath: SegmentPath;
}

export function MainPanel({
  nav,
  setActiveSegmentPath,
  activeSegmentPath,
}: MainPanelProps) {
  const { cardSkin } = useThemeContext();
  const { user } = useAuthContext();
  const canViewSettings = hasPermission(user, PERMISSIONS.settingsRead);

  return (
    <div className="main-panel">
      <div
        className={clsx(
          "flex h-full w-full flex-col items-center border-gray-800 bg-gray-950 ltr:border-r rtl:border-l",
          cardSkin === "shadow" ? "shadow-soft shadow-gray-950/20" : "",
        )}
      >
        {/* Application Logo */}
        <div className="flex pt-3.5">
          <Link to="/">
            <Logo className="size-10 text-primary-400" />
          </Link>
        </div>

        <Menu
          nav={nav}
          activeSegmentPath={activeSegmentPath}
          setActiveSegmentPath={setActiveSegmentPath}
        />

        {/* Bottom Links */}
        <div className="flex flex-col items-center space-y-3 py-2.5">
          {canViewSettings && (
            <Item
              id={settings.id}
              component={Link}
              to="/settings/appearance"
              title="Settings"
              isActive={activeSegmentPath === settings.path}
              icon={settings.icon}
            />
          )}
          <Profile />
        </div>
      </div>
    </div>
  );
}
