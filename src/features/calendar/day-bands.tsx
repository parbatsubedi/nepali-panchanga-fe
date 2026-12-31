import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Day } from "@/lib/api/types";
import { clock, clockOn, placement, tithiName } from "@/lib/format";

const rows = ["tithi", "nakshatra", "yoga", "karana"] as const;

/** One axis from sunrise to the next sunrise. It is a picture: ElementTable below says the same in words. */
export function DayBands({ panchanga }: { panchanga: Day["panchanga"] }) {
  const { date, sunrise, sunset, next_sunrise: next, elements, tithi_timeline: tithis } = panchanga;
  const t = useTranslations("day");
  const c = useTranslations("calendar");
  const other = { next: c("nextDay"), previous: c("previousDay") };
  const daylight = placement(sunrise, sunset, sunrise, next)?.width ?? 50;
  return (
    <div aria-hidden className="np-bands">
      <div className="np-band">
        <span />
        <div>
          <div className="np-sky-day" style={{ width: `${daylight}%` }}>
            <Sun className="size-4 shrink-0" />
            <span>{clock(sunrise)}</span>
          </div>
          <div className="np-sky-night" style={{ width: `${100 - daylight}%` }}>
            <Moon className="size-4 shrink-0" />
            <span>{clock(sunset)}</span>
            <span className="np-sky-end">{clock(next)}</span>
          </div>
        </div>
      </div>
      {rows.map((key) => (
        <div className="np-band" key={key}>
          <span>{key === "tithi" || key === "nakshatra" ? c(key) : t(key)}</span>
          <div>
            {(key === "tithi" ? tithis : elements[key]).map((span) => {
              const box = placement(span.start, span.end, sunrise, next);
              if (!box) return null;
              return (
                <div key={span.start} className={`np-seg-${span.id % 2}`} style={{ width: `${box.width}%` }}>
                  {box.width > 7 && <b>{key === "tithi" ? tithiName(span) : span.name}</b>}
                  {box.width > 22 && <span>{clockOn(span.end, date, other)}</span>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
