"use client";

import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import type { Beliefs } from "@/lib/api/types";
import { localDigits } from "@/lib/format";

/** A searchable list of folk beliefs, written in Nepali. */
export function BeliefList({ list }: { list: Beliefs }) {
  const t = useTranslations("beliefs");
  const [query, setQuery] = useState("");
  const found = list.entries.filter((entry) => entry.some((text) => text.includes(query.trim())));
  return (
    <>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {t("search")}
        <Input type="search" className="h-11" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {list.about && (
        <details className="border-b pb-3" lang="ne">
          <summary className="cursor-pointer font-medium">{list.about_title}</summary>
          {list.about.map((paragraph) => (
            <p key={paragraph} className="pt-2">
              {paragraph}
            </p>
          ))}
        </details>
      )}
      {list.count_label && (
        <h2 className="np-h2" lang="ne">
          {list.count_label.replace("{n}", localDigits(list.entries.length, "ne"))}
        </h2>
      )}
      <p className="np-muted" lang="ne">
        {list.note}
      </p>
      {found.length === 0 && <EmptyState icon={SearchX}>{t("none")}</EmptyState>}
      <dl className="divide-y border-y" lang="ne">
        {found.map(([thing, meaning]) => (
          <div key={thing} className="py-3">
            <dt className="font-medium">{thing}</dt>
            <dd className="text-muted-foreground">{meaning}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
