import { useTranslations } from "next-intl";
import type { Kundali } from "@/lib/api/types";
import type { findCity } from "@/lib/cities";
import { degreesMinutes } from "@/lib/format";
import { KundaliChart } from "./kundali-chart";
import { ChinaPrint } from "./kundali-china";

const day = (iso: string) => iso.slice(0, 10);

export function KundaliResult({ chart, city }: { chart: Kundali; city: ReturnType<typeof findCity> }) {
  const { lagna, grahas, panchanga } = chart;
  const t = useTranslations("kundali");
  const columns = useTranslations("graha");
  const moon = grahas[1];
  const tithi = panchanga.tithi[0];
  const facts = [
    [t("lagna"), `${lagna.rashi.name} ${degreesMinutes(lagna.degree_in_rashi)}`],
    [t("moonSign"), moon.rashi.name],
    [t("birthNakshatra"), t("pada", { nakshatra: moon.nakshatra.name, pada: moon.pada })],
    [t("tithi"), `${tithi.paksha?.name} ${tithi.name}`],
    [t("weekday"), chart.vara.name],
    [t("yoga"), panchanga.yoga[0].name],
    [t("karana"), panchanga.karana[0].name],
  ];
  return (
    <div className="space-y-10">
      <ChinaPrint chart={chart} city={city} />
      <dl className="divide-y border-y text-sm">
        {facts.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-3 py-2">
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="grid gap-8 sm:grid-cols-2">
        <KundaliChart title={t("lagnaChart")} lagnaSign={lagna.rashi.id} placed={grahas} />
        <KundaliChart
          title={t("navamsa")}
          lagnaSign={lagna.navamsa_rashi.id}
          placed={grahas.map((g) => ({ id: g.id, house: g.navamsa_house }))}
        />
      </div>
      <table className="w-full text-sm">
        <thead className="border-b text-left text-muted-foreground">
          <tr>
            {[columns("graha"), columns("rashi"), columns("degree"), columns("house"), columns("nakshatra")].map((h) => (
              <th key={h} scope="col" className="py-2 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y border-b">
          {grahas.map((g) => (
            <tr key={g.id}>
              <th scope="row" className="py-2 text-left font-normal">
                {g.name}
                {g.retrograde && <span className="text-muted-foreground"> ({columns("retrograde")})</span>}
              </th>
              <td>{g.rashi.name}</td>
              <td className="font-mono tabular-nums">{degreesMinutes(g.degree_in_rashi)}</td>
              <td className="tabular-nums">{g.house}</td>
              <td>
                {g.nakshatra.name} {g.pada}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <section aria-labelledby="dasha">
        <h2 id="dasha" className="section-title">
          {t("dasha")}
        </h2>
        <div className="divide-y border-y text-sm">
          {chart.vimshottari.map((d) => (
            <details key={d.id}>
              <summary className="flex cursor-pointer justify-between gap-3 py-2">
                <span>{d.name}</span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {day(d.start)} – {day(d.end)}
                </span>
              </summary>
              <ul className="space-y-1 pb-3 pl-4">
                {d.antardasha.map((a) => (
                  <li key={a.start} className="flex justify-between gap-3">
                    <span>{a.name}</span>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {day(a.start)} – {day(a.end)}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </section>
      <p className="max-w-[65ch] text-sm text-muted-foreground">{t("note")}</p>
    </div>
  );
}
