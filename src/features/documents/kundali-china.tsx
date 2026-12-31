"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Kundali } from "@/lib/api/types";
import type { City, People } from "./china-parts";
import { CHINA_KEY } from "./china-view";

/** Kept on this device for the next chart. */
const remembered = ["jyotishi", "contact"] as const;
const KEPT = "astrologer";

const people = ["name", "father", "mother", "gotra", "grandfather", "address", "jyotishi", "contact"] as const;

/** The name fields and the buttons that open the china or the tippan in a new tab. */
export function ChinaPrint({ chart, city }: { chart: Kundali; city: City }) {
  const [names, setNames] = useState<People>({ name: "", father: "", mother: "", gotra: "", grandfather: "", address: "", jyotishi: "", contact: "", child: "son" });
  // Read after the first render: the server has no storage.
  useEffect(() => {
    const kept = localStorage.getItem(KEPT);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is only there in the browser
    if (kept) setNames((typed) => ({ ...typed, ...(JSON.parse(kept) as Partial<People>) }));
  }, []);
  const lang = useLocale();
  const t = useTranslations("china");
  // The names go to the new tab through session storage, never to the server.
  const open = (doc: "china" | "tippan") => {
    const kept = Object.fromEntries(remembered.map((key) => [key, names[key]]));
    localStorage.setItem(KEPT, JSON.stringify(kept));
    sessionStorage.setItem(CHINA_KEY, JSON.stringify({ chart, city, names, doc }));
    window.open(`/${lang}/kundali/china`, "_blank");
  };

  return (
    <section aria-label={t("title")} className="space-y-3 border-y py-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {people.map((key) => (
          <label key={key} className="space-y-1 text-sm">
            <span>{t(key)}</span>
            <input
              value={names[key]}
              maxLength={60}
              onChange={(e) => setNames({ ...names, [key]: e.target.value })}
              className="block h-9 w-full rounded-md border bg-background px-2"
            />
          </label>
        ))}
        <label className="space-y-1 text-sm">
          <span>{t("child")}</span>
          <select
            value={names.child}
            onChange={(e) => setNames({ ...names, child: e.target.value as People["child"] })}
            className="block h-9 w-full rounded-md border bg-background px-2"
          >
            <option value="son">{t("son")}</option>
            <option value="daughter">{t("daughter")}</option>
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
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
      </div>
    </section>
  );
}

