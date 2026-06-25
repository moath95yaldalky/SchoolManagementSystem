import clsx from "clsx";
import { useState } from "react";

// Local Imports
import { Spinner } from "@/components/ui";
import { useLocaleContext } from "@/app/contexts/locale/context";
import { locales, LocaleCode } from "@/i18n/langs";

// ----------------------------------------------------------------------

interface LanguageItem {
  value: LocaleCode;
  label: string;
  flag: string;
}

const langs: LanguageItem[] = Object.keys(locales).map((key) => ({
  value: key as LocaleCode,
  label: locales[key as LocaleCode].label,
  flag: locales[key as LocaleCode].flag,
}));

interface LanguageSelectorProps {
  variant?: "dark" | "surface";
}

const LanguageSelector = ({ variant = "dark" }: LanguageSelectorProps) => {
  const [loadingLang, setLoadingLang] = useState<LocaleCode | null>(null);
  const { locale, updateLocale } = useLocaleContext();
  const isSurface = variant === "surface";

  const onLanguageSelect = async (lang: LocaleCode) => {
    if (lang === locale || loadingLang) return;

    setLoadingLang(lang);
    try {
      await updateLocale(lang);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingLang(null);
    }
  };

  return (
    <div
      className={clsx(
        "flex items-center gap-1 rounded-full border p-1",
        isSurface
          ? "border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-dark-700"
          : "border-gray-700 bg-white/5",
      )}
    >
      {langs.map((lang) => {
        const isSelected = lang.value === locale;
        const isLoading = loadingLang === lang.value;

        return (
          <button
            key={lang.value}
            type="button"
            onClick={() => void onLanguageSelect(lang.value)}
            disabled={!!loadingLang}
            className={clsx(
              "flex h-8 items-center gap-2 rounded-full px-3 text-sm font-medium outline-hidden transition-colors disabled:cursor-wait disabled:opacity-70",
              isSelected
                ? "bg-primary-600 text-white shadow-sm shadow-primary-950/20"
                : isSurface
                  ? "text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:bg-gray-100 focus:text-gray-900 dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white dark:focus:bg-white/10 dark:focus:text-white"
                  : "text-gray-300 hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white",
            )}
          >
            {isLoading ? (
              <Spinner color="primary" className="size-5" />
            ) : (
              <img
                className="size-5"
                src={`/images/flags/svg/rounded/${lang.flag}.svg`}
                alt={lang.value}
              />
            )}
            <span className="hidden sm:inline">{lang.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export { LanguageSelector };
