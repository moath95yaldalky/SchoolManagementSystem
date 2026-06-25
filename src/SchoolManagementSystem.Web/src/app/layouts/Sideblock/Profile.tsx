import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react";
import { ArrowLeftStartOnRectangleIcon } from "@heroicons/react/24/outline";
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
    <Popover className="relative flex">
      <PopoverButton
        as={Avatar}
        size={9}
        role="button"
        src="/images/avatar/avatar-12.jpg"
        indicator={
          <AvatarDot
            color="success"
            className="-m-0.5 size-3 ltr:right-0 rtl:left-0"
          />
        }
        className="cursor-pointer"
      />
      <Transition
        enter="duration-200 ease-out"
        enterFrom="translate-y-2 opacity-0"
        enterTo="translate-y-0 opacity-100"
        leave="duration-200 ease-out"
        leaveFrom="translate-y-0 opacity-100"
        leaveTo="translate-y-2 opacity-0"
      >
        <PopoverPanel
          anchor={{ to: "bottom end", gap: 12 }}
          className="border-gray-150 shadow-soft dark:border-dark-600 dark:bg-dark-700 z-70 flex w-64 flex-col rounded-lg border bg-white transition dark:shadow-none"
        >
          {() => (
            <>
              <div className="dark:bg-dark-800 flex items-center gap-4 rounded-t-lg bg-gray-100 px-4 py-5">
                <Avatar size={14} src="/images/avatar/avatar-12.jpg" />
                <div>
                  {canViewSettings ? (
                    <Link
                      className="hover:text-primary-600 focus:text-primary-600 dark:text-dark-100 dark:hover:text-primary-400 dark:focus:text-primary-400 text-base font-medium text-gray-700"
                      to="/settings/general"
                    >
                      {displayName}
                    </Link>
                  ) : (
                    <span className="dark:text-dark-100 text-base font-medium text-gray-700">
                      {displayName}
                    </span>
                  )}

                  <p className="dark:text-dark-300 mt-0.5 text-xs text-gray-400">
                    {roleName}
                  </p>
                </div>
              </div>
              <div className="flex flex-col pt-4 pb-5">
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
