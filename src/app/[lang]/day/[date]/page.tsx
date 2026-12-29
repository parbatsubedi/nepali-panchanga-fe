import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { CalculationNote } from "@/components/calculation-note";
import { GrahaTable } from "@/components/graha-table";
import { DaySummary } from "@/components/day-summary";
import { Loading } from "@/components/loading";
import { OfficialDayTable } from "@/components/official-day";
import { StatusNote } from "@/components/status-note";
import { TithiTimeline } from "@/components/tithi-timeline";
import { getDay } from "@/lib/api/client";
import type { ElementKey } from "@/lib/api/types";
import { selected } from "@/lib/selected";
import { clock, clockOn } from "@/lib/format";

const elementKeys: ElementKey[] = ["tithi", "nakshatra", "nakshatra_pada", "yoga", "karana", "moon_rashi", "sun_rashi"];

export default function DayPage(props: PageProps<"/[lang]/day/[date]">) {
  return (
    <Suspense fallback={<Loading />}>
      <DayContent params={props.params} />
    </Suspense>
  );
}

async function DayContent({ params }: Pick<PageProps<"/[lang]/day/[date]">, "params">) {
  const { date } = await params;
  const { city, method, query } = await selected();
  const lang = await getLocale();
  const [t, c] = await Promise.all([getTranslations("day"), getTranslations("calendar")]);
  const place = await getTranslations("cities");
  const day = await getDay(lang, date, query);
  if (!day) notFound();
  const p = day.panchanga;
  const degrees = p.degrees_at_sunrise;
  const facts = [
    [t("moonrise"), p.moonrise ? clock(p.moonrise) : "—"],
    [t("moonset"), p.moonset ? clock(p.moonset) : "—"],
    [t("lunarMonth"), day.lunar_month.adhik ? t("adhik", { month: day.lunar_month.name }) : day.lunar_month.name],
    [t("shaka"), day.eras.shaka_samvat],
    [t("nepal"), day.eras.nepal_sambat],
  ];
  const sky = [
    ...(method.id === "surya"
      ? ([
          [t("sunSurya"), p.longitudes_at_sunrise.sun],
          [t("moonSurya"), p.longitudes_at_sunrise.moon],
        ] as const)
      : []),
    [t("sunModern"), degrees.sun_sidereal],
    [t("moonModern"), degrees.moon_sidereal],
    [t("elongation"), degrees.moon_sun_elongation],
    [t("ayanamsa"), degrees.ayanamsa],
  ] as const;

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <aside className="space-y-4 lg:col-span-4">
        <Link href={`/patro/${day.bs.year}/${day.bs.month}`} className="text-sm underline underline-offset-4">
          {t("monthLink", { month: day.bs.month_name })}
        </Link>
        <StatusNote status={day.calendar_status} />
        <DaySummary day={day} label={c("day")} />
      </aside>
      <div className="space-y-10 lg:col-span-8">
        <OfficialDayTable date={date} />
        <TithiTimeline panchanga={p} />
        <section>
          <h2 className="section-title">{t("panchanga")}</h2>
          <table className="w-full text-sm">
            <thead className="sr-only">
              <tr>
                <th>{t("element")}</th>
                <th>{t("value")}</th>
              </tr>
            </thead>
            <tbody className="divide-y border-y">
              {elementKeys.map((key) => (
                <tr key={key} className="align-top">
                  <th scope="row" className="w-32 py-2.5 text-left font-normal text-muted-foreground">
                    {key === "tithi" || key === "nakshatra" ? c(key) : t(key)}
                  </th>
                  <td className="py-2.5">
                    <ul className="space-y-1">
                      {p.elements[key].map((el) => (
                        <li key={el.start} className="flex flex-wrap justify-between gap-x-4">
                          <span>
                            {el.paksha && `${el.paksha.name} `}
                            {el.name}
                            {key === "nakshatra_pada" && ` ${el.number}`}
                          </span>
                          <span className="font-mono text-xs text-muted-foreground tabular-nums">
                            {c("until", { time: clockOn(el.end, p.date, { next: c("nextDay"), previous: c("previousDay") }) })}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <div className="grid gap-10 sm:grid-cols-12">
          <dl className="divide-y border-y text-sm sm:col-span-5">
            {facts.map(([term, value]) => (
              <div key={term} className="flex justify-between gap-3 py-2">
                <dt className="text-muted-foreground">{term}</dt>
                <dd className="tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <section className="sm:col-span-7">
            <h2 className="mb-2 text-sm text-muted-foreground">{t("degrees")}</h2>
            <dl className="divide-y border-y text-sm">
              {sky.map(([term, value]) => (
                <div key={term} className="flex justify-between gap-3 py-2">
                  <dt>{term}</dt>
                  <dd className="font-mono tabular-nums">{value.toFixed(4)}°</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
        <GrahaTable grahas={p.grahas_at_sunrise} />
        <CalculationNote calculation={day.calculation} city={place(city.id)} method={method.id} />
      </div>
    </div>
  );
}
