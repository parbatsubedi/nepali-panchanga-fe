import { Stamp } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Day, ElementKey, OfficialDay } from "@/lib/api/types";
import { clockOn, tithiName } from "@/lib/format";
import { shown } from "@/features/official/official-fields";

const keys: ElementKey[] = ["tithi", "nakshatra", "nakshatra_pada", "yoga", "karana", "moon_rashi", "sun_rashi"];
/** The elements the printed panchanga gives an end for. */
const printed: Partial<Record<ElementKey, "tithi" | "nakshatra" | "yoga" | "karana">> = {
  tithi: "tithi", nakshatra: "nakshatra", yoga: "yoga", karana: "karana",
};

/** The day's elements, with the official panchanga's values in blue ink beside them when it has this date. */
export function ElementTable({ panchanga, official }: { panchanga: Day["panchanga"]; official: OfficialDay | null }) {
  const t = useTranslations("day");
  const c = useTranslations("calendar");
  const labels = useTranslations("officialFields");
  const form = useTranslations("official");
  const other = { next: c("nextDay"), previous: c("previousDay") };
  const value = (field: keyof OfficialDay["values"]) => shown(official?.values[field] ?? "", form("wholeDay"));
  return (
    <table className="np-table np-elements">
      <thead>
        <tr>
          <th scope="col">{t("element")}</th>
          <th scope="col">
            <span className="np-tag">{t("calculated")}</span>
          </th>
          {official && (
            <th scope="col">
              <span className="np-tag np-tag--official">
                <Stamp className="size-3.5" aria-hidden />
                {t("officialColumn")}
              </span>
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {keys.map((key) => {
          const name = printed[key];
          return (
            <tr key={key}>
              <th scope="row">{key === "tithi" || key === "nakshatra" ? c(key) : t(key)}</th>
              <td>
                <ul>
                  {panchanga.elements[key].map((el) => (
                    <li key={el.start}>
                      <span>
                        {key === "tithi" ? tithiName(el) : el.name}
                        {key === "nakshatra_pada" && ` ${el.number}`}
                      </span>
                      <span className="np-mono">{c("until", { time: clockOn(el.end, panchanga.date, other) })}</span>
                    </li>
                  ))}
                </ul>
              </td>
              {official &&
                (name ? (
                  <td className="np-ink">
                    <ul>
                      <li>
                        <span className="np-mono">{c("until", { time: value(`${name}_end`) })}</span>
                      </li>
                      <li>
                        <span className="np-mono">
                          {labels(`${name}_ghadi`)} {value(`${name}_ghadi`)}
                        </span>
                      </li>
                    </ul>
                  </td>
                ) : (
                  <td />
                ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
