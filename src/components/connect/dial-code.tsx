"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { createApi } from "@/lib/secure/api";

export const nepalDialCode = "+977";

type CountryCode = { dial_code: string; name: string };

/** The country code in front of a number. Nepal is the one choice until the API's list arrives. */
export function DialCode({ base, value, onChange }: { base: string; value: string; onChange: (value: string) => void }) {
  const t = useTranslations("connect");
  const locale = useLocale();
  const [codes, setCodes] = useState<CountryCode[]>([{ dial_code: nepalDialCode, name: "" }]);

  useEffect(() => {
    createApi(base)
      .get<CountryCode[]>("/country-codes")
      .then(setCodes)
      // Nepal stays on offer.
      .catch(() => {});
  }, [base, locale]);

  return (
    <div className="relative shrink-0">
      {/* The closed box shows the code alone; the list, which names the countries, lies over it. */}
      <span aria-hidden className="flex h-11 items-center gap-1 rounded-l-md border border-r-0 border-input pl-3 pr-2 font-mono text-sm tabular-nums">
        {value}
        <span className="text-muted-foreground">▾</span>
      </span>
      <select
        aria-label={t("countryCode")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="peer absolute inset-0 w-full cursor-pointer opacity-0"
      >
        {codes.map((code) => (
          <option key={code.dial_code} value={code.dial_code}>
            {code.dial_code} {code.name}
          </option>
        ))}
      </select>
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-l-md peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50" />
    </div>
  );
}
