"use client";

import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import type { Kundali, Period } from "@/lib/api/types";
import { localDigits } from "@/lib/format";

const systems = ["vimshottari", "tribhagi", "yogini"] as const;

/** The three dashas, with the elapsed part deducted or not. */
export function DashaSection({ chart }: { chart: Kundali }) {
  const t = useTranslations("kundali");
  const [system, setSystem] = useState<(typeof systems)[number]>("vimshottari");
  const [uncut, setUncut] = useState(false);
  const periods = (uncut ? chart[`${system}_uncut`] : undefined) ?? chart[system];
  return (
    <section className="flex flex-col gap-3">
      <div role="group" aria-label={t("dashaSystem")} className="np-seg self-start">
        {systems.map((id) => (
          <button key={id} type="button" aria-pressed={system === id} onClick={() => setSystem(id)}>
            {t(id)}
          </button>
        ))}
      </div>
      {chart.vimshottari_uncut && (
        <div role="group" aria-label={t("bhukti")} className="np-seg self-start">
          {([false, true] as const).map((value) => (
            <button key={String(value)} type="button" aria-pressed={uncut === value} onClick={() => setUncut(value)}>
              {t(value ? "dashaUncut" : "dashaCut")}
            </button>
          ))}
        </div>
      )}
      <DashaList key={`${system}-${uncut}`} periods={periods} />
    </section>
  );
}

/** A period's BS dates. Past the calendar's years there is no BS date; both are then AD, and say so. */
export function usePeriodRange() {
  const t = useTranslations("kundali");
  const lang = useLocale();
  return (p: Period) =>
    p.start_bs && p.end_bs
      ? `${localDigits(p.start_bs, lang)} – ${localDigits(p.end_bs, lang)}`
      : `${localDigits(p.start.slice(0, 10), lang)} – ${localDigits(p.end.slice(0, 10), lang)} ${t("adDates")}`;
}

/** The periods of one dasha. The bar shows how far into each one today is; the running one is red and open. */
export function DashaList({ periods }: { periods: (Period & { antardasha?: Period[] })[] }) {
  const t = useTranslations("kundali");
  const lang = useLocale();
  const [now] = useState(() => Date.now());
  const running = (p: Period) => Date.parse(p.start) <= now && now < Date.parse(p.end);
  const passed = (p: Period) =>
    Math.min(100, Math.max(0, ((now - Date.parse(p.start)) / (Date.parse(p.end) - Date.parse(p.start))) * 100));
  const range = usePeriodRange();
  return (
    <div className="np-dasha">
      {periods.map((period) => (
        <details key={period.start + period.end} className={running(period) ? "is-now" : undefined} open={running(period) && !!period.antardasha}>
          <summary>
            <b>{period.name}</b>
            <i aria-hidden>
              <i style={{ width: `${passed(period)}%` }} />
            </i>
            <span className="np-mono">
              {range(period)}
              {period.end_age !== undefined && (
                <small className="block">
                  {t("ages", { from: localDigits(period.start_age ?? 0, lang), to: localDigits(period.end_age, lang) })}
                </small>
              )}
            </span>
            {period.antardasha && <ChevronDown className="np-icon size-4" aria-hidden />}
          </summary>
          {period.antardasha && (
            <ul>
              {period.antardasha.map((sub) => (
                <li key={sub.start + sub.end} className={running(sub) ? "is-now" : undefined}>
                  <span>{sub.name}</span>
                  <span className="np-mono">{range(sub)}</span>
                </li>
              ))}
            </ul>
          )}
        </details>
      ))}
    </div>
  );
}
