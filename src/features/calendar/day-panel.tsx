import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Day } from "@/lib/api/types";
import { clock, clockOn, localDigits, tithiName } from "@/lib/format";
import { CopyButton } from "@/components/copy-button";
import { MoonPhase } from "./moon-phase";

/** One day at a glance, on the only solid red field in the product. */
export function DayPanel({ day, label, open }: { day: Day; label?: string; open?: boolean }) {
  const { elements, sunrise, sunset, vara, date } = day.panchanga;
  const lang = useLocale();
  const t = useTranslations("calendar");
  const tithi = elements.tithi[0];
  const nakshatra = elements.nakshatra[0];
  const until = (end: string) => t("until", { time: clockOn(end, date, { next: t("nextDay"), previous: t("previousDay") }) });
  const number = localDigits(day.bs.day, lang);
  const monthYear = `${day.bs.month_name} ${localDigits(day.bs.year, lang)}`;
  const rows = [
    [t("tithi"), tithiName(tithi), until(tithi.end)],
    [t("nakshatra"), nakshatra.name, until(nakshatra.end)],
    [t("sunrise"), clock(sunrise), ""],
    [t("sunset"), clock(sunset), ""],
  ];
  return (
    <section className="np-day" aria-label={label ?? t("day")}>
      <div className="np-day-top">
        <p>{label ? `${label} · ${vara.name}` : vara.name}</p>
        <p className="np-mono">{day.ad}</p>
      </div>
      <div className="np-day-fig">
        <div>
          <p className="np-day-num">{number}</p>
          <p className="np-day-month">{monthYear}</p>
        </div>
        <MoonPhase tithi={tithi.id} size={104} label={t("moon", { tithi: tithiName(tithi) })} />
      </div>
      {day.festivals.length > 0 && <p className="np-day-fest">{day.festivals.map((f) => f.name).join(" · ")}</p>}
      <dl>
        {rows.map(([term, value, note]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>
              {note ? value : <span className="np-mono">{value}</span>}
              {note && <span className="np-mono">{note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <div className="np-day-act">
        {open && (
          <Link href={`/day/${day.bs.date}`} className="np-btn np-btn--onday np-btn--md">
            {t("fullDay")}
          </Link>
        )}
        <CopyButton text={`${number} ${monthYear}, ${vara.name} (${day.ad})`} className="np-btn np-btn--onday-ghost np-btn--md" />
      </div>
    </section>
  );
}
