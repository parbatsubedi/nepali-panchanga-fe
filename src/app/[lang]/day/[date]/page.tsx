import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { CalculationNote } from "@/components/calculation-note";
import { DailyTimings } from "@/features/calendar/daily-timings";
import { DayBands } from "@/features/calendar/day-bands";
import { DayPanel } from "@/features/calendar/day-panel";
import { ElementTable } from "@/features/calendar/element-table";
import { FactList } from "@/components/fact-list";
import { GrahaTable } from "@/components/graha-table";
import { Loading } from "@/components/loading";
import { Pager } from "@/features/calendar/pager";
import { StatusNote } from "@/components/status-note";
import { Link } from "@/i18n/navigation";
import { getDay, getMonth, getOfficialDay } from "@/lib/api/client";
import { adjacentMonth, clock } from "@/lib/format";
import { shown } from "@/features/official/official-fields";
import { selected } from "@/lib/selected";

export default function DayPage(props: PageProps<"/[lang]/day/[date]">) {
  return (
    <Suspense fallback={<Loading />}>
      <DayContent params={props.params} />
    </Suspense>
  );
}

async function DayContent({ params }: Pick<PageProps<"/[lang]/day/[date]">, "params">) {
  const { date } = await params;
  const { place, method, query } = await selected();
  const lang = await getLocale();
  const [t, c] = await Promise.all([getTranslations("day"), getTranslations("calendar")]);
  const [g, labels, form] = await Promise.all([
    getTranslations("graha"),
    getTranslations("officialFields"),
    getTranslations("official"),
  ]);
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

  const { year, month, day: number } = day.bs;
  const [list, official] = await Promise.all([
    getMonth(lang, String(year), String(month), query),
    getOfficialDay(lang, date),
  ]);
  // Neighbouring dates come from the API's months: no calendar arithmetic here.
  const neighbour = async (step: 1 | -1) => {
    const near = list?.days?.[number - 1 + step];
    if (near) return `/day/${near.bs.date}`;
    const next = adjacentMonth(year, month, step);
    const days = (await getMonth(lang, String(next.year), String(next.month), query))?.days;
    const edge = step > 0 ? days?.[0] : days?.at(-1);
    return edge && `/day/${edge.bs.date}`;
  };
  const [previous, next] = await Promise.all([neighbour(-1), neighbour(1)]);
  const dayTithi = p.elements.tithi[0];

  return (
    <div className="np-split">
      <div className="np-split-lead">
        <DayPanel day={day} label={c("day")} />
      </div>
      <div className="np-split-main">
        <Pager
          title={t("full")}
          sub={day.ad}
          previous={{ label: t("previousDay"), href: previous }}
          next={{ label: t("nextDay"), href: next }}
        >
          <Link href={`/patro/${year}/${month}`} className="np-btn np-btn--ghost np-btn--md">
            <CalendarDays className="size-4" aria-hidden />
            {t("monthLink", { month: day.bs.month_name })}
          </Link>
        </Pager>
        <StatusNote status={day.calendar_status} />
        <DailyTimings day={day} choghadiya />
        <section>
          <h2 className="np-h2">{t("sunToSun")}</h2>
          <DayBands panchanga={p} />
          {Date.parse(dayTithi.end) <= Date.parse(p.sunrise) && (
            <p className="np-muted mt-2">{t("endedBeforeSunrise", { tithi: dayTithi.name })}</p>
          )}
        </section>
        <div className={official ? "flex flex-col gap-6" : "np-pair"}>
          <section>
            <h2 className="np-h2">{t("panchanga")}</h2>
            <ElementTable panchanga={p} official={official} />
            {official && (
              <>
                <div className="mt-4">
                  <FactList
                    items={(["dinaman", "sunrise", "sunset"] as const).map(
                      (field) => [labels(field), shown(official.values[field] ?? "", form("wholeDay"))] as const,
                    )}
                  />
                </div>
                <p className="np-muted mt-2">{t("officialNote")}</p>
              </>
            )}
          </section>
          <section>
            <h2 className="np-h2">{g("title")}</h2>
            <GrahaTable grahas={p.grahas_at_sunrise} />
            <p className="np-muted mt-3">{g("note")}</p>
          </section>
        </div>
        <section>
          <h2 className="np-h2">{t("degrees")}</h2>
          <FactList items={sky.map(([term, value]) => [term, `${value.toFixed(4)}°`] as const)} />
        </section>
        <CalculationNote calculation={day.calculation} city={place.name} method={method.id} />
      </div>
      <div className="np-split-side">
        <FactList items={facts.map(([term, value]) => [String(term), value] as const)} />
      </div>
    </div>
  );
}
