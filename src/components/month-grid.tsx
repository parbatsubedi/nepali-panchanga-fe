import Link from "next/link";
import type { Month } from "@/lib/api/types";
import { toNepaliDigits, weekdaysNe } from "@/lib/format";
import { cn } from "cn";

export function MonthGrid({ month, todayAd }: { month: Month; todayAd?: string }) {
  return (
    <div>
      <div className="grid grid-cols-7 border-b text-xs text-muted-foreground">
        {weekdaysNe.map((name, i) => (
          <div key={name} className={cn("px-2 py-2", i === 6 && "text-primary")}>
            {name}
          </div>
        ))}
      </div>
      <ol className="grid grid-cols-7">
        {Array.from({ length: month.first_weekday }, (_, i) => (
          <li key={`blank-${i}`} aria-hidden className="border-b" />
        ))}
        {month.days.map((day) => {
          const festival = day.festivals[0]?.name_ne;
          const tithi = day.panchanga.elements.tithi[0];
          const saturday = day.panchanga.vara.id === 7;
          const today = day.ad === todayAd;
          return (
            <li key={day.ad} className="min-w-0 border-b">
              <Link
                href={`/day/${day.bs.date}`}
                aria-current={today ? "date" : undefined}
                className="flex h-full min-h-20 flex-col gap-1 p-2 transition-colors duration-150 ease-out hover:bg-muted/60 aria-[current=date]:bg-muted aria-[current=date]:shadow-[inset_0_2px_0_var(--primary)] sm:min-h-28"
              >
                <span className="flex items-baseline justify-between gap-1">
                  <span className={cn("font-heading text-xl sm:text-3xl", saturday && "text-primary")}>
                    {toNepaliDigits(day.bs.day)}
                  </span>
                  <span className="font-mono text-[0.65rem] text-muted-foreground tabular-nums">
                    {Number(day.ad.slice(8))}
                  </span>
                </span>
                <span className="truncate text-xs text-muted-foreground">{tithi.name_ne}</span>
                {festival && <span className="hidden truncate text-xs sm:block">{festival}</span>}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
