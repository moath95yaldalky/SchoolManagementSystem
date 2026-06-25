// Import Dependencies
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import clsx from "clsx";
import { useTranslation } from "react-i18next";

// Local Imports
import SearchIcon from "@/assets/dualicons/search.svg?react";
import { ChatLogButton } from "@/components/template/ChatLogButton";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { Notifications } from "@/components/template/Notifications";
import { Button } from "@/components/ui";
import { SidebarToggleBtn } from "@/components/shared/SidebarToggleBtn";
import { useBreakpointsContext } from "@/app/contexts/breakpoint/context";
import { Profile } from "../Profile";
import { Search } from "@/components/template/Search";
import { useThemeContext } from "@/app/contexts/theme/context";

// ----------------------------------------------------------------------

export function Header() {
  const { smAndUp } = useBreakpointsContext();
  const { cardSkin } = useThemeContext();
  const { t } = useTranslation();

  return (
    <header
      className={clsx(
        "app-header transition-content sticky top-0 z-20 flex h-[65px] items-center gap-1 border-b border-gray-800 bg-gray-950/95 px-(--margin-x) text-gray-100 backdrop-blur-sm backdrop-saturate-150 max-sm:justify-between",
        cardSkin === "bordered" ? "shadow-none" : "shadow-sm shadow-gray-950/20",
      )}
    >
      <div className="contents xl:hidden">
        <SidebarToggleBtn />
      </div>

      <div className="flex items-center gap-2 sm:flex-1">
        <div className="flex-1">
          <Search
            renderButton={(open: () => void) => (
              <>
                {smAndUp && (
                  <button
                    onClick={open}
                    className="flex items-center gap-4 text-gray-300 outline-hidden transition-colors hover:text-white focus:text-white max-sm:hidden"
                  >
                    <div className="flex items-center gap-2">
                      <MagnifyingGlassIcon className="size-5" />
                      <span>{t("common.searchHere")}</span>
                    </div>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="22"
                      height="20"
                      aria-hidden="true"
                    >
                      <path
                        fill="none"
                        stroke="currentColor"
                        d="M3.5.5h12c1.7 0 3 1.3 3 3v13c0 1.7-1.3 3-3 3h-12c-1.7 0-3-1.3-3-3v-13c0-1.7 1.3-3 3-3z"
                        opacity="0.4"
                      ></path>
                      <path
                        fill="currentColor"
                        d="M11.8 6L8 15.1h-.9L10.8 6h1z"
                      ></path>
                    </svg>
                  </button>
                )}
                <Button
                  onClick={open}
                  variant="flat"
                  isIcon
                  className="relative size-9 rounded-full text-gray-200 hover:bg-white/10 sm:hidden"
                >
                  <SearchIcon className="size-6" />
                </Button>
              </>
            )}
          />
        </div>
        <Notifications />
        <ChatLogButton />
        <LanguageSelector />
        <Profile />
      </div>
    </header>
  );
} 
