"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { Kundali } from "@/lib/api/types";
import { avakahada, ayana, fromMoon, ritu } from "@/lib/china";
import { clock, degreesMinutes, toNepaliDigits as ne, weekdaysNe } from "@/lib/format";
import { KundaliChart } from "./kundali-chart";

const people = [
  ["name", "जातकको नाम"],
  ["father", "बुबाको नाम"],
  ["mother", "आमाको नाम"],
  ["gotra", "गोत्र"],
] as const;

type People = Record<(typeof people)[number][0], string>;

/** The name fields and the print button. The names stay in the browser. */
export function ChinaPrint({ chart, place }: { chart: Kundali; place: string }) {
  const [names, setNames] = useState<People>({ name: "", father: "", mother: "", gotra: "" });
  // The sheet lives in <body>, which only exists in the browser.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const sheet = useRef<HTMLDivElement>(null);

  const print = async () => {
    await document.fonts.ready;
    // One page exactly as long as the china.
    const height = Math.ceil(((sheet.current?.scrollHeight ?? 1000) * 25.4) / 96) + 4;
    const page = document.createElement("style");
    page.textContent = `@page { size: 210mm ${height}mm; margin: 0 }`;
    document.head.append(page);
    addEventListener("afterprint", () => page.remove(), { once: true });
    window.print();
  };

  return (
    <section aria-label="चिना" className="space-y-3 border-y py-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {people.map(([key, label]) => (
          <label key={key} className="space-y-1 text-sm">
            <span>{label}</span>
            <input
              value={names[key]}
              maxLength={60}
              onChange={(e) => setNames({ ...names, [key]: e.target.value })}
              className="block h-9 w-full rounded-md border bg-background px-2"
            />
          </label>
        ))}
      </div>
      <button
        type="button"
        onClick={print}
        className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98]"
      >
        चिना प्रिन्ट गर्नुहोस्
      </button>
      {mounted &&
        createPortal(
          <div ref={sheet} className="china" aria-hidden>
            <China chart={chart} place={place} names={names} />
          </div>,
          document.body,
        )}
    </section>
  );
}

const Heading = ({ children }: { children: string }) => <h3 className="china-heading">॥ {children} ॥</h3>;

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="china-rows">
      {rows.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function China({ chart, place, names }: { chart: Kundali; place: string; names: People }) {
  const { lagna, grahas, panchanga, bs, eras, ishta_kaal: ishta, dinaman, lunar_month: lunar } = chart;
  const [sun, moon] = grahas;
  const tithi = panchanga.tithi[0];
  const a = avakahada(moon.nakshatra.id, moon.pada, moon.rashi.id);
  const weekday = weekdaysNe[chart.vara.id - 1];
  const birthDate = chart.birth.slice(0, 10);
  const blank = "..............................";
  const position = (rashi: number, degree: number) => `${ne(rashi - 1)} रा. ${ne(degreesMinutes(degree))}`;
  const day = (iso: string) => ne(iso.slice(0, 10));
  const time = (t: { ghati: number; pala: number }) => `${ne(t.ghati)} घडी ${ne(t.pala)} पला`;

  return (
    <article>
      <header>
        <p>॥ श्री गणेशाय नमः ॥</p>
        <h2>जन्मपत्रिका (चिना)</h2>
        <p className="china-verse">
          जननी जन्मसौख्यानां वर्धनी कुलसम्पदाम् ।<br />
          पदवी पूर्वपुण्यानां लिख्यते जन्मपत्रिका ॥
        </p>
      </header>

      <p className="china-prose">
        श्री विक्रम संवत् {ne(bs.year)}, शाके {ne(eras.shaka_samvat)}, नेपाल संवत् {ne(eras.nepal_sambat)},{" "}
        {ayana(sun.rashi.id)}, {ritu(sun.rashi.id)} ऋतु, {bs.month_name_ne} महिना {ne(bs.day)} गते,{" "}
        {lunar.adhik && "अधिक "}
        {lunar.name_ne} (अमान्त) {tithi.paksha?.name_ne} पक्ष, {tithi.name_ne} तिथि, {weekday}बार,{" "}
        {moon.nakshatra.name_ne} नक्षत्र, {panchanga.yoga[0].name_ne} योग, {panchanga.karana[0].name_ne} करण,
        सूर्योदयदेखि इष्टकाल {time(ishta)} जाँदा, {place}मा {lagna.rashi.name_ne} लग्नमा{" "}
        {names.father || blank} र {names.mother || blank}का सन्तान {names.name || blank}को जन्म भएको हो।
      </p>

      <Heading>जन्म विवरण</Heading>
      <Rows
        rows={[
          ["नाम", names.name || blank],
          ["बुबा", names.father || blank],
          ["आमा", names.mother || blank],
          ["गोत्र", names.gotra || blank],
          ["जन्म मिति (वि.सं.)", ne(bs.date)],
          ["जन्म मिति (ई.सं.)", ne(birthDate)],
          ["जन्म समय", ne(clock(chart.birth))],
          ["जन्म स्थान", place],
          ["सूर्योदय", `${ne(clock(chart.sunrise))} (${day(chart.sunrise)} ई.सं.)`],
          ["सूर्यास्त", ne(clock(chart.sunset))],
          ["दिनमान", time(dinaman)],
          ["इष्टकाल", time(ishta)],
        ]}
      />

      <Heading>अवकहडा चक्र</Heading>
      <Rows
        rows={[
          ["नामाक्षर", a.syllable],
          ["जन्म नक्षत्र", `${moon.nakshatra.name_ne}, ${ne(moon.pada)} चरण`],
          ["चन्द्र राशि", moon.rashi.name_ne],
          ["राशि स्वामी", a.lord],
          ["लग्न", `${lagna.rashi.name_ne} ${ne(degreesMinutes(lagna.degree_in_rashi))}`],
          ["सूर्य राशि", sun.rashi.name_ne],
          ["वर्ण", a.varna],
          ["गण", a.gana],
          ["योनि", a.yoni],
          ["नाडी", a.nadi],
        ]}
      />

      <Heading>लग्न कुण्डली</Heading>
      <KundaliChart title="लग्न कुण्डली" lagnaSign={lagna.rashi.id} placed={grahas} />
      <Heading>चन्द्र कुण्डली</Heading>
      <KundaliChart title="चन्द्र कुण्डली" lagnaSign={moon.rashi.id} placed={fromMoon(grahas, moon.rashi.id)} />
      <Heading>नवांश कुण्डली</Heading>
      <KundaliChart
        title="नवांश कुण्डली"
        lagnaSign={lagna.navamsa_rashi.id}
        placed={grahas.map((g) => ({ id: g.id, house: g.navamsa_house }))}
      />

      <Heading>ग्रह स्पष्ट</Heading>
      <table>
        <thead>
          <tr>
            {["ग्रह", "राश्यादि", "राशि", "नक्षत्र", "भाव"].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>लग्न</td>
            <td>{position(lagna.rashi.id, lagna.degree_in_rashi)}</td>
            <td>{lagna.rashi.name_ne}</td>
            <td>
              {lagna.nakshatra.name_ne} {ne(lagna.pada)}
            </td>
            <td>{ne(1)}</td>
          </tr>
          {grahas.map((g) => (
            <tr key={g.id}>
              <td>
                {g.name_ne}
                {g.retrograde && " (वक्री)"}
              </td>
              <td>{position(g.rashi.id, g.degree_in_rashi)}</td>
              <td>{g.rashi.name_ne}</td>
              <td>
                {g.nakshatra.name_ne} {ne(g.pada)}
              </td>
              <td>{ne(g.house)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Heading>विंशोत्तरी महादशा र अन्तर्दशा</Heading>
      {chart.vimshottari.map((d) => (
        <table key={d.id} className="china-dasha">
          <caption>
            {d.name_ne} महादशा: {day(d.start)} देखि {day(d.end)} सम्म
          </caption>
          <tbody>
            {d.antardasha.map((p) => (
              <tr key={p.start}>
                <td>{p.name_ne}</td>
                <td>{day(p.start)}</td>
                <td>{day(p.end)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ))}

      <footer>
        <p>॥ शुभम् भवतु ॥</p>
        <p className="china-note">
          कम्प्युटर गणनाबाट तयार गरिएको: ग्रह आधुनिक (दृक्) गणनाका, राहु-केतु मध्यम, दशा वर्ष ३६५.२५ दिनको। दशाका
          मिति ई.सं. मा छन्। धार्मिक कार्यमा प्रयोग गर्नुअघि ज्योतिषीबाट रुजु गराउनुहोस्।
        </p>
      </footer>
    </article>
  );
}
