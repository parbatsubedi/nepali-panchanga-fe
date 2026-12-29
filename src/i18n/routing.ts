import { defineRouting } from "next-intl/routing";

/** The language is the first part of every address. Nepali is the default. */
export const routing = defineRouting({ locales: ["ne", "en"], defaultLocale: "ne", localePrefix: "always" });

export type Lang = (typeof routing.locales)[number];
