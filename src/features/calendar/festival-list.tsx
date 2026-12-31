import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Year } from "@/lib/api/types";
import { localDigits, tithiName } from "@/lib/format";
import { MoonPhase } from "./moon-phase";

/** Festivals in date order under their BS month. Dates before `todayAd` are grey. */
export function FestivalList({ festivals, todayAd, compact }: {
  festivals: Year["festivals"];
  todayAd?: string;
  compact?: boolean;
}) {
  const lang = useLocale();
  const month = useTranslations("bsMonths");
  const groups = new Map<string, Year["festivals"]>();
  for (const festival of festivals) {
    const key = festival.date.slice(0, 7);
    groups.set(key, [...(groups.get(key) ?? []), festival]);
  }
  return (
    <div className={compact ? "np-fests np-fests--compact" : "np-fests"}>
      {[...groups].map(([key, list]) => (
        <section key={key}>
          <h2>{month(String(Number(key.slice(5))) as "1")}</h2>
          <ol>
            {list.map((f) => (
              <li key={`${f.date}-${f.id}`}>
                <Link href={`/day/${f.date}`} className={todayAd && f.ad < todayAd ? "is-past" : undefined}>
                  <b>{localDigits(Number(f.date.slice(8)), lang)}</b>
                  <span>
                    <strong>{f.name}</strong>
                    {f.vara && f.tithi && (
                      <small>
                        {f.vara.name} · {tithiName(f.tithi)}
                      </small>
                    )}
                  </span>
                  <span>{f.tithi && <MoonPhase tithi={f.tithi.id} size={18} />}</span>
                  <time dateTime={f.ad}>{f.ad}</time>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
