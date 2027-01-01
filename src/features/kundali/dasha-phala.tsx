"use client";

import { Hourglass } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { FactList } from "@/components/fact-list";
import type { Kundali, Period, Reading } from "@/lib/api/types";
import { usePeriodRange } from "./dasha-list";

/** What the running period of each dasha stands for, with the elapsed part deducted or not. */
export function DashaPhalaView({ chart, reading }: { chart: Kundali; reading: Reading }) {
  const t = useTranslations("kundali");
  const lang = useLocale();
  const range = usePeriodRange();
  const [uncut, setUncut] = useState(false);
  // Vimshottari and Tribhagi share their lords, and so what the lords stand for.
  const byId = (entries: Reading["mahadashas"]) => new Map(entries?.map((e) => [e.name.id, e.text]));
  const lords = byId(reading.mahadashas);
  const yoginis = byId(reading.yoginis);
  const running = (
    [
      ["vimshottari", lords],
      ["tribhagi", lords],
      ["yogini", yoginis],
    ] as const
  ).flatMap(([system, texts]) => {
    const periods: (Period & { antardasha?: Period[] })[] = (uncut ? chart[`${system}_uncut`] : undefined) ?? chart[system];
    const period = periods.find((p) => p.current);
    return period && texts.has(period.id) ? [{ system, period, texts }] : [];
  });
  return (
    <section className="flex max-w-[65ch] flex-col gap-4" lang={lang}>
      <p className="np-muted">{reading.note}</p>
      {chart.vimshottari_uncut && (
        <div role="group" aria-label={t("bhukti")} className="np-seg self-start">
          {([false, true] as const).map((value) => (
            <button key={String(value)} type="button" aria-pressed={uncut === value} onClick={() => setUncut(value)}>
              {t(value ? "dashaUncut" : "dashaCut")}
            </button>
          ))}
        </div>
      )}
      {running.length === 0 && <EmptyState icon={Hourglass}>{t("noRunningDasha")}</EmptyState>}
      {running.map(({ system, period, texts }) => {
        const sub = period.antardasha?.find((p) => p.current);
        return (
          <div key={system}>
            <h2 className="np-h2">{t("runningSystemDasha", { system: t(system), name: period.name })}</h2>
            <p className="np-mono">{range(period)}</p>
            <p>{texts.get(period.id)}</p>
            {sub && (
              <>
                <h3 className="pt-3 font-semibold">{t("runningSubDasha", { name: sub.name })}</h3>
                <p className="np-mono">{range(sub)}</p>
                <p>{texts.get(sub.id)}</p>
              </>
            )}
          </div>
        );
      })}
      {reading.mahadashas && (
        <details>
          <summary className="cursor-pointer np-h2">{t("allDashaPhala")}</summary>
          <FactList items={reading.mahadashas.map((period) => [period.name.name, period.text] as const)} />
        </details>
      )}
    </section>
  );
}
