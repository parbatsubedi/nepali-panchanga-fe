"use client";

import { useLocale, useTranslations } from "next-intl";
import { routing, type Lang } from "@/i18n/routing";

// Each language is named in its own words, the same in both message files.
const names = { ne: "languageNe", en: "languageEn" } as const;

// A full navigation: the whole page changes language, and messaging releases its tab lock first.
function choose(lang: Lang) {
  document.cookie = `NEXT_LOCALE=${lang}; path=/; max-age=31536000; samesite=lax`;
  location.assign(location.pathname.replace(/^\/(ne|en)(?=\/|$)/, `/${lang}`) + location.search);
}

export function LanguageSwitch() {
  const current = useLocale();
  const t = useTranslations("app");
  return (
    <div role="group" aria-label={t("language")} className="flex divide-x divide-border text-sm">
      {routing.locales.map((lang) => (
        <button
          key={lang}
          type="button"
          lang={lang}
          aria-pressed={lang === current}
          onClick={() => lang !== current && choose(lang)}
          className="min-h-11 px-1.5 sm:px-2.5 text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground aria-pressed:font-semibold aria-pressed:text-foreground aria-pressed:underline aria-pressed:decoration-primary aria-pressed:decoration-2 aria-pressed:underline-offset-8"
        >
          {t(names[lang])}
        </button>
      ))}
    </div>
  );
}
