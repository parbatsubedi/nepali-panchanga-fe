import { getLocale, getTranslations } from "next-intl/server";
import { getOfficialDay } from "@/lib/api/client";
import { officialFields, shown } from "@/lib/official-fields";

/** The verified values of the official panchanga, when this date has them. */
export async function OfficialDayTable({ date }: { date: string }) {
  const day = await getOfficialDay(await getLocale(), date);
  if (!day) return null;
  const [t, labels, form] = await Promise.all([getTranslations("day"), getTranslations("officialFields"), getTranslations("official")]);
  return (
    <section>
      <h2 className="section-title">{t("official")}</h2>
      <dl className="grid divide-y border-y text-sm sm:grid-cols-2 sm:gap-x-8">
        {officialFields
          .filter((field) => field !== "gate")
          .map((field) => (
            <div key={field} className="flex justify-between gap-3 py-2">
              <dt className="text-muted-foreground">{labels(field)}</dt>
              <dd className="font-mono tabular-nums">{shown(day.values[field] ?? "", form("wholeDay"))}</dd>
            </div>
          ))}
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">{t("officialNote")}</p>
    </section>
  );
}
