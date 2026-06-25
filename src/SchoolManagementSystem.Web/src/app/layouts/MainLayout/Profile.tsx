// Import Dependencies
import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react";
import {
  ArrowLeftStartOnRectangleIcon,
} from "@heroicons/react/24/outline";
import { Link, useNavigate } from "react-router";

// Local Imports
import { useAuthContext } from "@/app/contexts/auth/context";
import { PERMISSIONS, hasPermission } from "@/app/security/permissions";
import { Avatar, AvatarDot, Button } from "@/components/ui";
import { GHOST_ENTRY_PATH } from "@/constants/app";

// ----------------------------------------------------------------------

export function Profile() {
  const navigate = useNavigate();
  const { logout, user } = useAuthContext();

  const handleLogout = async () => {
    await logout();
    navigate(GHOST_ENTRY_PATH, { replace: true });
  };

  const displayName = user?.name || user?.email || "School User";
  const roleName = user?.role || user?.roles?.[0] || "User";
  const canViewSettings = hasPermission(user, PERMISSIONS.settingsRead);

  return (
    <Popover className="relative">
      <PopoverButton
        as={Avatar}
        size={12}
        role="button"
        src="/images/avatar/avatar-12.jpg"
        alt="Profile"
        indicator={
          <AvatarDot color="success" className="ltr:right-0 rtl:left-0" />
        }
        className="cursor-pointer"

      />
      <Transition
        enter="duration-200 ease-out"
        enterFrom="translate-x-2 opacity-0"
        enterTo="translate-x-0 opacity-100"
        leave="duration-200 ease-out"
        leaveFrom="translate-x-0 opacity-100"
        leaveTo="translate-x-2 opacity-0"
      >
        <PopoverPanel
          anchor={{ to: "right end", gap: 12 }}
          className="z-70 flex w-64 flex-col rounded-lg border border-gray-150 bg-white shadow-soft transition dark:border-dark-600 dark:bg-dark-700 dark:shadow-none"
        >
          {() => (
            <>
              {/* User Info */}
              <div className="flex items-center gap-4 rounded-t-lg bg-gray-100 px-4 py-5 dark:bg-dark-800">
                <Avatar
                  size={14}
                  src="/images/avatar/avatar-12.jpg"
                  alt="Profile"
                />
                <div>
                  {canViewSettings ? (
                    <Link
                      className="text-base font-medium text-gray-700 hover:text-primary-600 focus:text-primary-600 dark:text-dark-100 dark:hover:text-primary-400 dark:focus:text-primary-400"
                      to="/settings/general"
                    >
                      {displayName}
                    </Link>
                  ) : (
                    <span className="text-base font-medium text-gray-700 dark:text-dark-100">
                      {displayName}
                    </span>
                  )}
                  <p className="mt-0.5 text-xs text-gray-400 dark:text-dark-300">
                    {roleName}
                  </p>
                </div>
              </div>

              <div className="flex flex-col pb-5 pt-4">
                {/* Logout Button */}
                <div className="px-4">
                  <Button className="w-full gap-2" onClick={handleLogout}>
                    <ArrowLeftStartOnRectangleIcon className="size-4.5" />
                    <span>Logout</span>
                  </Button>
                </div>
              </div>
            </>
          )}
        </PopoverPanel>
      </Transition>
    </Popover>
  );
}
