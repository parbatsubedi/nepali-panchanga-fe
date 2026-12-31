import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Month } from "@/lib/api/types";
import { localDigits, tithiName } from "@/lib/format";
import { cn } from "cn";
import { MoonPhase } from "./moon-phase";

/** One cell a day: BS date, AD date, moon, tithi and festival. */
export function MonthGrid({ month, todayAd }: { month: Month; todayAd?: string }) {
  const lang = useLocale();
  const t = useTranslations("weekdays");
  return (
    <div className="np-month">
      <div className="np-week" aria-hidden>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className={i === 6 ? "is-hol" : undefined}>
            {t(String(i))}
          </span>
        ))}
      </div>
      <ol>
        {Array.from({ length: month.first_weekday }, (_, i) => (
          <li key={`blank-${i}`} aria-hidden />
        ))}
        {month.days.map((day) => {
          const tithi = day.panchanga.elements.tithi[0];
          const festival = day.festivals.at(-1)?.name;
          const today = day.ad === todayAd;
          const number = localDigits(day.bs.day, lang);
          const spoken = [`${number} ${day.bs.month_name}`, day.panchanga.vara.name, tithiName(tithi), ...day.festivals.map((f) => f.name)];
          return (
            <li key={day.ad}>
              <Link
                href={`/day/${day.bs.date}`}
                className={cn(today && "is-today", day.panchanga.vara.id === 7 && "is-hol")}
                aria-current={today ? "date" : undefined}
                aria-label={spoken.join(", ")}
              >
                <span className="np-cell-top">
                  <b>{number}</b>
                  <small>{Number(day.ad.slice(8))}</small>
                </span>
                <span className="np-cell-tithi">
                  <MoonPhase tithi={tithi.id} size={13} />
                  <span>{tithi.name}</span>
                </span>
                {festival && (
                  <span className="np-cell-fest">
                    <i />
                    <span>{festival}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
