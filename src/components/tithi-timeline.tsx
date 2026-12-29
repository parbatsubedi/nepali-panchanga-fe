import { useTranslations } from "next-intl";
import type { Day } from "@/lib/api/types";
import { clock, clockOn, placement } from "@/lib/format";

/** The day's tithis from sunrise to the next sunrise. */
export function TithiTimeline({ panchanga }: { panchanga: Day["panchanga"] }) {
  const { date, sunrise, next_sunrise: next, elements, tithi_timeline: tithis } = panchanga;
  const t = useTranslations("day");
  const c = useTranslations("calendar");
  const other = { next: c("nextDay"), previous: c("previousDay") };
  const dayTithi = elements.tithi[0];
  const ended = Date.parse(dayTithi.end) <= Date.parse(sunrise);

  return (
    <section aria-labelledby="tithi-timeline">
      <h2 id="tithi-timeline" className="section-title">
        {t("tithiOrder")}
      </h2>
      <div aria-hidden className="relative h-9 overflow-hidden rounded-md border">
        {tithis.map((span, i) => {
          const box = placement(span.start, span.end, sunrise, next);
          if (!box) return null;
          return (
            <div
              key={span.start}
              className={`absolute inset-y-0 truncate border-r border-background px-2 text-xs leading-9 ${i % 2 ? "bg-muted" : "bg-primary/15"}`}
              style={{ left: `${box.left}%`, width: `${box.width}%` }}
            >
              {span.name}
            </div>
          );
        })}
      </div>
      <div aria-hidden className="mt-1 flex justify-between font-mono text-xs text-muted-foreground tabular-nums">
        <span>{c("sunrise")} {clock(sunrise)}</span>
        <span>{t("nextSunrise")} {clock(next)}</span>
      </div>
      <ol className="mt-3 divide-y border-y text-sm">
        {tithis.map((span) => (
          <li key={span.start} className="flex flex-wrap justify-between gap-x-4 py-2">
            <span>
              {span.paksha?.name} {span.name}
            </span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {clockOn(span.start, date, other)} – {clockOn(span.end, date, other)}
            </span>
          </li>
        ))}
      </ol>
      {ended && (
        <p className="mt-2 max-w-[65ch] text-sm text-muted-foreground">
          {t("endedBeforeSunrise", { tithi: dayTithi.name })}
        </p>
      )}
    </section>
  );
}
