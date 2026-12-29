import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Month } from "@/lib/api/types";
import { localDigits } from "@/lib/format";
import { cn } from "cn";

/** Ruled like the printed पात्रो: every box lined, Saturday in red, the gate large in the middle. */
export function MonthGrid({ month, todayAd }: { month: Month; todayAd?: string }) {
  const lang = useLocale();
  const t = useTranslations("weekdays");
  const trailing = (7 - ((month.first_weekday + month.days.length) % 7)) % 7;
  const blank = "border-r border-b border-foreground/20 bg-muted/50";
  return (
    <div className="border-t-2 border-foreground">
      <div className="grid grid-cols-7 border-l border-foreground/20 text-center text-sm font-medium">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className={cn("border-r border-b border-foreground/20 bg-muted py-2", i === 6 && "text-primary")}>
            {t(String(i))}
          </div>
        ))}
      </div>
      <ol className="grid grid-cols-7 border-l border-foreground/20">
        {Array.from({ length: month.first_weekday }, (_, i) => (
          <li key={`blank-${i}`} aria-hidden className={blank} />
        ))}
        {month.days.map((day) => {
          const festival = day.festivals[0]?.name;
          const tithi = day.panchanga.elements.tithi[0];
          const saturday = day.panchanga.vara.id === 7;
          const today = day.ad === todayAd;
          return (
            <li key={day.ad} className="min-w-0 border-r border-b border-foreground/20">
              <Link
                href={`/day/${day.bs.date}`}
                aria-current={today ? "date" : undefined}
                className="flex h-full min-h-24 flex-col items-center justify-between gap-1 p-1 text-center outline-none transition-colors duration-150 ease-out hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=date]:bg-primary/10 aria-[current=date]:shadow-[inset_0_0_0_2px_var(--primary)] sm:min-h-32"
              >
                <span className="self-end font-mono text-[0.65rem] leading-none text-muted-foreground tabular-nums">
                  {Number(day.ad.slice(8))}
                </span>
                <span className={cn("font-heading text-3xl leading-none sm:text-5xl", saturday && "text-primary")}>
                  {localDigits(day.bs.day, lang)}
                </span>
                <span className="w-full">
                  {festival && <span className="hidden truncate text-xs text-primary sm:block">{festival}</span>}
                  <span className="block truncate text-xs text-muted-foreground">{tithi.name}</span>
                </span>
              </Link>
            </li>
          );
        })}
        {Array.from({ length: trailing }, (_, i) => (
          <li key={`end-${i}`} aria-hidden className={blank} />
        ))}
      </ol>
    </div>
  );
}
