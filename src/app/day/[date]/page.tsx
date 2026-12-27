import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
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

const elementLabels: [ElementKey, string][] = [
  ["tithi", "तिथि"],
  ["nakshatra", "नक्षत्र"],
  ["nakshatra_pada", "नक्षत्र पाद"],
  ["yoga", "योग"],
  ["karana", "करण"],
  ["moon_rashi", "चन्द्र राशि"],
  ["sun_rashi", "सूर्य राशि"],
];

export default function DayPage(props: PageProps<"/day/[date]">) {
  return (
    <Suspense fallback={<Loading />}>
      <DayContent params={props.params} />
    </Suspense>
  );
}

async function DayContent({ params }: Pick<PageProps<"/day/[date]">, "params">) {
  const { date } = await params;
  const { city, method, query } = await selected();
  const day = await getDay(date, query);
  if (!day) notFound();
  const p = day.panchanga;
  const degrees = p.degrees_at_sunrise;
  const facts = [
    ["चन्द्रोदय", p.moonrise ? clock(p.moonrise) : "—"],
    ["चन्द्रास्त", p.moonset ? clock(p.moonset) : "—"],
    ["चान्द्र महिना", `${day.lunar_month.adhik ? "अधिक " : ""}${day.lunar_month.name_ne}`],
    ["शाके संवत्", day.eras.shaka_samvat],
    ["नेपाल संवत्", day.eras.nepal_sambat],
  ];
  const sky = [
    ...(method.id === "surya"
      ? ([
          ["सूर्य, सूर्यसिद्धान्त", p.longitudes_at_sunrise.sun],
          ["चन्द्र, सूर्यसिद्धान्त", p.longitudes_at_sunrise.moon],
        ] as const)
      : []),
    ["सूर्य (निरयण), आधुनिक", degrees.sun_sidereal],
    ["चन्द्र (निरयण), आधुनिक", degrees.moon_sidereal],
    ["चन्द्र − सूर्य", degrees.moon_sun_elongation],
    ["अयनांश", degrees.ayanamsa],
  ] as const;

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <aside className="space-y-4 lg:col-span-4">
        <Link href={`/patro/${day.bs.year}/${day.bs.month}`} className="text-sm underline underline-offset-4">
          {day.bs.month_name_ne} महिना
        </Link>
        <StatusNote status={day.calendar_status} />
        <DaySummary day={day} label="दिन" />
      </aside>
      <div className="space-y-10 lg:col-span-8">
        <OfficialDayTable date={date} />
        <TithiTimeline panchanga={p} />
        <section>
          <h2 className="font-heading mb-3 text-2xl tracking-tight">पञ्चाङ्ग</h2>
          <table className="w-full text-sm">
            <thead className="sr-only">
              <tr>
                <th>Element</th>
                <th>Value and end time</th>
              </tr>
            </thead>
            <tbody className="divide-y border-y">
              {elementLabels.map(([key, label]) => (
                <tr key={key} className="align-top">
                  <th scope="row" className="w-32 py-2.5 text-left font-normal text-muted-foreground">
                    {label}
                  </th>
                  <td className="py-2.5">
                    <ul className="space-y-1">
                      {p.elements[key].map((el) => (
                        <li key={el.start} className="flex flex-wrap justify-between gap-x-4">
                          <span>
                            {el.paksha && `${el.paksha.name_ne} `}
                            {el.name_ne}
                            {key === "nakshatra_pada" && ` ${el.number}`}
                          </span>
                          <span className="font-mono text-xs text-muted-foreground tabular-nums">
                            {clockOn(el.end, p.date)} सम्म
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
            <h2 className="mb-2 text-sm text-muted-foreground">सूर्योदयमा अंश</h2>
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
        <CalculationNote calculation={day.calculation} city={city.name} method={method.id} />
      </div>
    </div>
  );
}
