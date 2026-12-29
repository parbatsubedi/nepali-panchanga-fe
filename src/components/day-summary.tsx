import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { Day } from "@/lib/api/types";
import { clock, clockOn, localDigits } from "@/lib/format";
import { CopyButton } from "./copy-button";

export function DaySummary({ day, label }: { day: Day; label: string }) {
  const { elements, sunrise, sunset, vara, date } = day.panchanga;
  const lang = useLocale();
  const t = useTranslations("calendar");
  const until = (end: string) => t("until", { time: clockOn(end, date, { next: t("nextDay"), previous: t("previousDay") }) });
  const names = day.festivals.map((f) => f.name);
  const tithi = elements.tithi[0];
  const rows = [
    [t("tithi"), `${tithi.paksha?.name} ${tithi.name}`, until(tithi.end)],
    [t("nakshatra"), elements.nakshatra[0].name, until(elements.nakshatra[0].end)],
    [t("sunrise"), clock(sunrise), ""],
    [t("sunset"), clock(sunset), ""],
  ];
  const number = localDigits(day.bs.day, lang);
  const monthYear = `${day.bs.month_name} ${localDigits(day.bs.year, lang)}`;
  const bsText = `${number} ${monthYear}`;
  return (
    <section className="space-y-5" aria-label={label}>
      <div className="border-t-2 border-foreground pt-2">
        <p className="text-sm text-muted-foreground">
          {label} · {vara.name}
        </p>
        {/* The date as the पात्रो prints it: a large numeral with the month beside it. */}
        <p className="flex items-end gap-4" aria-label={bsText}>
          <span aria-hidden className="font-heading text-8xl leading-none text-primary">
            {number}
          </span>
          <span aria-hidden className="pb-1">
            <span className="font-heading block text-3xl tracking-[-0.025em]">{monthYear}</span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">{day.ad}</span>
          </span>
        </p>
      </div>
      {names.length > 0 && <p className="text-primary">{names.join(" · ")}</p>}
      <dl className="divide-y border-y">
        {rows.map(([term, value, note]) => (
          <div key={term} className="grid grid-cols-[6rem_1fr] gap-2 py-2.5 text-sm">
            <dt className="text-muted-foreground">{term}</dt>
            <dd>
              {value}
              {note && <span className="block font-mono text-xs text-muted-foreground tabular-nums">{note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-2">
        <Link
          href={`/day/${day.bs.date}`}
          className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98]"
        >
          {t("fullDay")}
        </Link>
        <CopyButton text={`${bsText}, ${vara.name} (${day.ad})`} />
      </div>
    </section>
  );
}
