// Import Dependencies
import clsx from "clsx";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "react-i18next";
import SearchIcon from "@/assets/dualicons/search.svg?react";

// Local Imports
import { useThemeContext } from "@/app/contexts/theme/context";
import { Search } from "@/components/template/Search";
import { Button } from "@/components/ui";
import { ChatLogButton } from "@/components/template/ChatLogButton";
import { LanguageSelector } from "@/components/template/LanguageSelector";
import { Notifications } from "@/components/template/Notifications";
import { SidebarToggleBtn } from "@/components/shared/SidebarToggleBtn";

// ----------------------------------------------------------------------

function SlashIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="20"
      aria-hidden="true"
      {...props}
    >
      <path
        fill="none"
        stroke="currentColor"
        d="M3.5.5h12c1.7 0 3 1.3 3 3v13c0 1.7-1.3 3-3 3h-12c-1.7 0-3-1.3-3-3v-13c0-1.7 1.3-3 3-3z"
        opacity="0.4"
      />
      <path fill="currentColor" d="M11.8 6L8 15.1h-.9L10.8 6h1z" />
    </svg>
  );
}

export function Header() {
  const { cardSkin } = useThemeContext();
  const { t } = useTranslation();

  return (
    <header
      className={clsx(
        "app-header transition-content sticky top-0 z-20 flex h-[65px] shrink-0 items-center justify-between border-b border-gray-800 bg-gray-950/95 px-(--margin-x) text-gray-100 backdrop-blur-sm backdrop-saturate-150",
        cardSkin === "shadow" ? "shadow-sm shadow-gray-950/20" : "shadow-none",
      )}
    >
      <SidebarToggleBtn />
      <div className="flex items-center gap-2 ltr:-mr-1.5 rtl:-ml-1.5">
        <Search
          renderButton={(open) => (
            <>
              <Button
                onClick={open}
                unstyled
                className="h-8 w-64 justify-between gap-2 rounded-full border border-gray-700 px-3 text-xs-plus text-gray-300 transition-colors hover:border-gray-500 hover:text-white max-sm:hidden"
              >
                <div className="flex items-center gap-2">
                  <MagnifyingGlassIcon className="size-4" />
                  <span className="text-gray-300">
                    {t("common.searchHere")}
                  </span>
                </div>
                <SlashIcon />
              </Button>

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
        <Notifications />
        <ChatLogButton />
        <LanguageSelector />
      </div>
    </header>
  );
}
