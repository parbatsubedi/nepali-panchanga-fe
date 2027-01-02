"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

const OTHER = "*";

/**
 * A gotra picked from the server's list, or typed when it is not there. Neither
 * control has a `name`.
 */
export function GotraSelect({ gotras, value, onChange }: { gotras: string[]; value: string; onChange: (gotra: string) => void }) {
  const t = useTranslations("china");
  // True when the gotra is typed, not picked.
  const [typed, setTyped] = useState(value !== "" && !gotras.includes(value));
  const box = "block h-9 w-full rounded-md border bg-background px-2";
  return (
    <>
      <label className="block space-y-1 text-sm">
        <span>{t("gotra")}</span>
        <select
          value={typed ? OTHER : value}
          onChange={(e) => {
            const other = e.target.value === OTHER;
            setTyped(other);
            onChange(other ? "" : e.target.value);
          }}
          className={box}
        >
          <option value="">{t("notStated")}</option>
          {gotras.map((gotra) => (
            <option key={gotra}>{gotra}</option>
          ))}
          <option value={OTHER}>{t("otherGotra")}</option>
        </select>
      </label>
      {typed && (
        <label className="block space-y-1 text-sm">
          <span>{t("typedGotra")}</span>
          <input value={value} maxLength={60} onChange={(e) => onChange(e.target.value)} className={box} />
        </label>
      )}
    </>
  );
}
