// Import Dependencies
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { Fragment, useEffect, useRef } from "react";
import {
  MagnifyingGlassIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import { Link } from "react-router";
import { useHotkeys } from "react-hotkeys-hook";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";

// Local Imports
import { Button, Input } from "@/components/ui";
import { useDisclosure, useFuse } from "@/hooks";
import { useThemeContext } from "@/app/contexts/theme/context";
import { createScopedKeydownHandler } from "@/utils/dom/createScopedKeydownHandler";
import { Highlight } from "@/components/shared/Highlight";
import { useAuthContext } from "@/app/contexts/auth/context";
import { getNavigationForUser } from "@/app/navigation/roleNavigation";
import { NavigationTree } from "@/@types/navigation";

// ----------------------------------------------------------------------

interface SearchResult {
  item: NavigationTree;
  refIndex: number;
}

/**
 * Search component props
 */
interface SearchProps {
  renderButton?: (openFn: () => void) => React.ReactNode;
}

/**
 * SearchDialog component props
 */
interface SearchDialogProps {
  isOpen?: boolean;
  close: () => void;
}

export function Search({ renderButton }: SearchProps) {
  const [isOpen, { open, close }] = useDisclosure(false);

  useHotkeys("/", () => open(), {
    ignoreModifiers: true,
    preventDefault: true,
  });

  return (
    <>
      <Transition appear show={isOpen} as={Fragment}>
        <Dialog
          as="div"
          className="fixed inset-0 z-100 flex flex-col items-center justify-center overflow-hidden sm:px-5 sm:py-6"
          onClose={close}
        >
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity dark:bg-black/30" />
          </TransitionChild>
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <DialogPanel className="dark:bg-dark-700 relative flex h-full w-full max-w-lg origin-bottom flex-col bg-white transition-all duration-300 sm:max-h-[600px] sm:rounded-lg">
              <SearchDialog close={close} />
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>

      {renderButton ? renderButton(open) : null}
    </>
  );
}

const searchInput = Math.random().toString(36).substring(2, 11);

export function SearchDialog({ close }: SearchDialogProps) {
  const { isDark } = useThemeContext();
  const { t } = useTranslation();
  const { user } = useAuthContext();
  const searchInputId = useRef(`search-input-${searchInput}`).current;
  const searchData = useMemo(
    () => flattenNav(getNavigationForUser(user)),
    [user],
  );
  const { result, query, setQuery } = useFuse(searchData, {
    keys: ["title"],
    threshold: 0.2,
    matchAllOnEmptyQuery: false,
  });

  useEffect(() => {
    const inputElement = document.getElementById(
      searchInputId,
    ) as HTMLInputElement;
    if (inputElement) {
      inputElement.focus();
    }
  }, [searchInputId]);

  return (
    <div data-search-wrapper className="flex flex-col overflow-hidden">
      <div className="dark:bg-dark-800 rounded-t-lg bg-gray-200 py-2 lg:py-3">
        <div className="flex items-center justify-between pr-4 pl-2 rtl:pr-2 rtl:pl-4">
          <Input
            id={searchInputId}
            placeholder={t("common.searchHere")}
            value={query}
            data-search-item
            onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
              setQuery(event.target.value)
            }
            classNames={{ root: "flex-1", input: "border-none" }}
            prefix={<MagnifyingGlassIcon className="size-5" />}
            onKeyDown={createScopedKeydownHandler({
              siblingSelector: "[data-search-item]",
              parentSelector: "[data-search-wrapper]",
              activateOnFocus: false,
              loop: true,
              orientation: "vertical",
            })}
          />
          <Button
            onClick={close}
            variant={isDark ? "filled" : "outlined"}
            className="px-3 py-1.5 text-xs"
          >
            ESC
          </Button>
        </div>
      </div>

      {result.length === 0 && query === "" && searchData.length > 0 && (
        <div className="mt-4">
          <h3 className="dark:text-dark-50 px-4 text-gray-800 sm:px-5">
            {t("search.popular")}
          </h3>
          <div className="mt-3 space-y-2 px-4">
            {searchData.slice(0, 6).map((item) => (
              <Link
                key={item.id}
                to={item.path || "#"}
                onClick={close}
                className="dark:bg-dark-600 dark:text-dark-100 flex items-center justify-between rounded-lg bg-gray-100 px-3 py-2 text-sm text-gray-800"
              >
                <span className="truncate">
                  {item.transKey ? t(item.transKey) : item.title || ""}
                </span>
                <ChevronRightIcon className="size-4.5 rtl:rotate-180" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {result.length === 0 && query !== "" && (
        <div className="flex flex-col overflow-y-auto py-4">
          <h3 className="dark:text-dark-50 px-4 text-gray-800 sm:px-5">
            {t("search.noResult")}
          </h3>
        </div>
      )}

      {result.length > 0 && (
        <div className="flex flex-col overflow-y-auto py-4">
          <h3 className="dark:text-dark-50 px-4 text-gray-800 sm:px-5">
            {t("search.result")}
          </h3>
          <div className="space-y-3 px-4 pt-3">
            {result.map(({ item, refIndex }: SearchResult) => (
              <Link
                key={refIndex}
                onKeyDown={createScopedKeydownHandler({
                  siblingSelector: "[data-search-item]",
                  parentSelector: "[data-search-wrapper]",
                  activateOnFocus: false,
                  loop: true,
                  orientation: "vertical",
                })}
                data-search-item
                to={item.path || "#"}
                className="group focus:ring-primary-500/50 dark:bg-dark-600 dark:text-dark-100 flex items-center justify-between space-x-2 rounded-lg bg-gray-100 px-2.5 py-2 tracking-wide text-gray-800 outline-hidden transition-all focus:ring-3 rtl:space-x-reverse"
                onClick={close}
              >
                <div className="min-w-0">
                  <span className="truncate">
                    <Highlight query={query}>
                      {item.transKey ? t(item.transKey) : item.title || ""}
                    </Highlight>
                  </span>
                </div>

                <ChevronRightIcon className="size-4.5 rtl:rotate-180" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function flattenNav(items: NavigationTree[]): NavigationTree[] {
  let flatArray: NavigationTree[] = [];
  items.forEach((item) => {
    if (item.path && item.type !== "collapse") {
      flatArray.push(item);
    }
    if (item.childs) {
      flatArray = flatArray.concat(flattenNav(item.childs));
    }
  });
  return flatArray;
}
