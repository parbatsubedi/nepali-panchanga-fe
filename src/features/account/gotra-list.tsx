"use client";

import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import type { Gotra } from "@/lib/api/types";

/** Every gotra with its surnames, narrowed by a surname or a gotra's name. */
export function GotraList({ gotras }: { gotras: Gotra[] }) {
  const t = useTranslations("gotra");
  const lang = useLocale();
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLowerCase();
  const found = gotras.filter((gotra) =>
    [gotra.name, gotra.name_ne, ...gotra.surnames].some((word) => word.toLowerCase().includes(wanted)),
  );
  return (
    <>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {t("search")}
        <Input type="search" className="h-11" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {found.length === 0 && <EmptyState icon={SearchX}>{t("none")}</EmptyState>}
      <ul className="divide-y border-y">
        {found.map((gotra) => (
          <li key={gotra.name_ne} className="py-4">
            <h2 className="font-heading text-2xl">{lang === "en" ? gotra.name : gotra.name_ne}</h2>
            {gotra.pravar && (
              <p className="np-muted">
                {t("pravar")}: {gotra.pravar}
              </p>
            )}
            <p lang="ne">{gotra.surnames.join(" · ")}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
