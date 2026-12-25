import type { Kundali } from "@/lib/api/types";
import type { findCity } from "@/lib/cities";
import { degreesMinutes } from "@/lib/format";
import { KundaliChart } from "./kundali-chart";
import { ChinaPrint } from "./kundali-china";

const day = (iso: string) => iso.slice(0, 10);

export function KundaliResult({ chart, city }: { chart: Kundali; city: ReturnType<typeof findCity> }) {
  const { lagna, grahas, panchanga } = chart;
  const moon = grahas[1];
  const tithi = panchanga.tithi[0];
  const facts = [
    ["लग्न", `${lagna.rashi.name_ne} ${degreesMinutes(lagna.degree_in_rashi)}`],
    ["चन्द्र राशि", moon.rashi.name_ne],
    ["जन्म नक्षत्र", `${moon.nakshatra.name_ne}, पाद ${moon.pada}`],
    ["तिथि", `${tithi.paksha?.name_ne} ${tithi.name_ne}`],
    ["वार", chart.vara.name_ne],
    ["योग", panchanga.yoga[0].name_ne],
    ["करण", panchanga.karana[0].name_ne],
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
        <KundaliChart title="लग्न कुण्डली" lagnaSign={lagna.rashi.id} placed={grahas} />
        <KundaliChart
          title="नवांश"
          lagnaSign={lagna.navamsa_rashi.id}
          placed={grahas.map((g) => ({ id: g.id, house: g.navamsa_house }))}
        />
      </div>
      <table className="w-full text-sm">
        <thead className="border-b text-left text-muted-foreground">
          <tr>
            {["ग्रह", "राशि", "अंश", "भाव", "नक्षत्र"].map((h) => (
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
                {g.name_ne}
                {g.retrograde && <span className="text-muted-foreground"> (वक्री)</span>}
              </th>
              <td>{g.rashi.name_ne}</td>
              <td className="font-mono tabular-nums">{degreesMinutes(g.degree_in_rashi)}</td>
              <td className="tabular-nums">{g.house}</td>
              <td>
                {g.nakshatra.name_ne} {g.pada}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <section aria-labelledby="dasha">
        <h2 id="dasha" className="font-heading mb-3 text-2xl tracking-[-0.025em]">
          विंशोत्तरी दशा
        </h2>
        <div className="divide-y border-y text-sm">
          {chart.vimshottari.map((d) => (
            <details key={d.id}>
              <summary className="flex cursor-pointer justify-between gap-3 py-2">
                <span>{d.name_ne}</span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {day(d.start)} – {day(d.end)}
                </span>
              </summary>
              <ul className="space-y-1 pb-3 pl-4">
                {d.antardasha.map((a) => (
                  <li key={a.start} className="flex justify-between gap-3">
                    <span>{a.name_ne}</span>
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
      <p className="max-w-[65ch] text-sm text-muted-foreground">
        ग्रह आधुनिक (दृक्) गणनाका हुन्, राहु-केतु मध्यम। भाव पूर्ण राशिका हिसाबले र दशा वर्ष ३६५.२५ दिनको मानिएको छ।
        परम्परागत विधिले बनाएको कुण्डली फरक पर्न सक्छ। फलादेश दिइएको छैन।
      </p>
    </div>
  );
}
