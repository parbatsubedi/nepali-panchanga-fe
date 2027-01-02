"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { localDigits } from "@/lib/format";
import type { People } from "./china-parts";
import { GotraSelect } from "./gotra-select";

/** What only the printed pages ask; the name, father and birthplace come with the birth. */
export type PrintNames = Omit<People, "name" | "father">;

/** The astrologer is kept on this device for the next chart. */
const KEPT = "astrologer";

export function usePrintNames() {
  const [names, setNames] = useState<PrintNames>({ mother: "", gotra: "", grandfather: "", address: "", jyotishi: "", contact: "", child: "son", garbha: "" });
  // Read after the first render: the server has no storage.
  useEffect(() => {
    const kept = localStorage.getItem(KEPT);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is only there in the browser
    if (kept) setNames((typed) => ({ ...typed, ...(JSON.parse(kept) as Partial<PrintNames>) }));
  }, []);
  const keep = () => localStorage.setItem(KEPT, JSON.stringify({ jyotishi: names.jyotishi, contact: names.contact }));
  return { names, setNames, keep };
}

const box = "block h-9 w-full rounded-md border bg-background px-2";

/**
 * The optional fields, among the birth details. None has a `name`, so the form
 * never sends them to the server.
 */
export function ChinaNames({ gotras, names, onChange }: { gotras: string[]; names: PrintNames; onChange: (names: PrintNames) => void }) {
  const lang = useLocale();
  const t = useTranslations("china");
  const set = (key: keyof PrintNames, value: string) => onChange({ ...names, [key]: value });
  const text = (key: "mother" | "grandfather" | "address" | "jyotishi" | "contact", label = t(key)) => (
    <label className="block space-y-1 text-sm">
      <span>{label}</span>
      <input value={names[key]} maxLength={60} onChange={(e) => set(key, e.target.value)} className={box} />
    </label>
  );
  return (
    <details className="w-full border-y py-3">
      <summary className="cursor-pointer font-medium">{t("optional")}</summary>
      <div className="space-y-3 pt-3">
        <label className="block space-y-1 text-sm">
          <span>{t("child")}</span>
          <select value={names.child} onChange={(e) => set("child", e.target.value)} className={box}>
            <option value="son">{t("son")}</option>
            <option value="daughter">{t("daughter")}</option>
          </select>
        </label>
        <label className="block space-y-1 text-sm">
          <span>{t("garbha")}</span>
          <select value={names.garbha} onChange={(e) => set("garbha", e.target.value)} className={box}>
            <option value="">{t("notStated")}</option>
            {Array.from({ length: 10 }, (_, i) => (
              <option key={i} value={i + 1}>
                {localDigits(i + 1, lang)}
              </option>
            ))}
          </select>
        </label>
        {text("mother")}
        {text("grandfather")}
        <GotraSelect gotras={gotras} value={names.gotra} onChange={(gotra) => set("gotra", gotra)} />
        {text("address")}
        {text("jyotishi")}
        {text("contact")}
      </div>
    </details>
  );
}
