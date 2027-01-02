"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Kundali } from "@/lib/api/types";
import type { City, People } from "./china-parts";
import { CHINA_KEY } from "./china-view";

/** The buttons that open the china or the tippan in a new tab. */
export function ChinaPrint({ chart, city, names, onOpen }: { chart: Kundali; city: City; names: People; onOpen: () => void }) {
  const lang = useLocale();
  const t = useTranslations("china");
  // The names go to the new tab through session storage, never to the server.
  const open = (doc: "china" | "tippan") => {
    onOpen();
    sessionStorage.setItem(CHINA_KEY, JSON.stringify({ chart, city, names, doc }));
    window.open(`/${lang}/kundali/china`, "_blank");
  };

  return (
    <section aria-label={t("title")} className="flex flex-wrap gap-2 border-y py-4">
      {(["china", "tippan"] as const).map((doc) => (
        <button
          key={doc}
          type="button"
          onClick={() => open(doc)}
          className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98]"
        >
          {t(doc === "china" ? "open" : "openTippan")}
        </button>
      ))}
    </section>
  );
}
