"use client";

/* eslint-disable @next/next/no-img-element -- printed drawings, loaded at once at a fixed size */
import { useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { GhatiPala, Kundali, Period, Placement } from "@/lib/api/types";
import { avakahada, ayana, dms, fromMoon, ritu, varga } from "@/lib/china";
import type { findCity } from "@/lib/cities";
import { clock, toNepaliDigits as ne, weekdaysNe } from "@/lib/format";
import { ChinaWheel } from "./china-wheel";

type City = ReturnType<typeof findCity>;

const people = [
  ["name", "जातकको नाम"],
  ["father", "बुबाको नाम"],
  ["mother", "आमाको नाम"],
  ["gotra", "गोत्र"],
  ["grandfather", "हजुरबुबाको नाम"],
  ["jyotishi", "ज्योतिषीको नाम"],
] as const;

type People = Record<(typeof people)[number][0], string> & { child: "पुत्र" | "पुत्री" };

const WIDTH_MM = 150;

/** The name fields and the print button. The names stay in the browser. */
export function ChinaPrint({ chart, city }: { chart: Kundali; city: City }) {
  const [names, setNames] = useState<People>({ name: "", father: "", mother: "", gotra: "", grandfather: "", jyotishi: "", child: "पुत्र" });
  // The sheet lives in <body>, which only exists in the browser.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const sheet = useRef<HTMLDivElement>(null);

  const print = async () => {
    await document.fonts.ready;
    await Promise.all([...(sheet.current?.querySelectorAll("img") ?? [])].map((i) => i.decode().catch(() => {})));
    // One page exactly as long as the china.
    const height = Math.ceil(((sheet.current?.scrollHeight ?? 1000) * 25.4) / 96) + 2;
    const page = document.createElement("style");
    page.textContent = `@page { size: ${WIDTH_MM}mm ${height}mm; margin: 0 }`;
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
        <label className="space-y-1 text-sm">
          <span>जातक</span>
          <select
            value={names.child}
            onChange={(e) => setNames({ ...names, child: e.target.value as People["child"] })}
            className="block h-9 w-full rounded-md border bg-background px-2"
          >
            <option>पुत्र</option>
            <option>पुत्री</option>
          </select>
        </label>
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
            <China chart={chart} city={city} names={names} />
          </div>,
          document.body,
        )}
    </section>
  );
}

const Banner = ({ children }: { children: string }) => <h3 className="china-banner">ॐ {children} ॐ</h3>;

/** A value filled into the printed text, in blue like a handwritten entry. */
const V = ({ children }: { children: React.ReactNode }) => <b>{children}</b>;

const ghati = (t: GhatiPala) => `${ne(t.ghati)} घ. ${ne(t.pala)} प.`;

/** 27.7172 as २७।४३, degrees and minutes. */
const arc = (value: string) => {
  const [d, m] = dms(Number(value));
  return `${ne(d)}।${ne(m)}`;
};

const marks = ["ल", "सू", "चं", "मं", "बु", "गु", "शु", "श", "रा", "के"];

/** One dasha as a grid, a round of its lords to each block, with the date each period ends. */
function DashaGrid({ periods, columns }: { periods: Period[]; columns: number }) {
  const rounds = Array.from({ length: Math.ceil(periods.length / columns) }, (_, i) =>
    periods.slice(i * columns, (i + 1) * columns),
  );
  return (
    <table>
      {rounds.map((round) => (
        <tbody key={round[0].start}>
          <tr>
            <th>ग्रहाः</th>
            {round.map((p) => (
              <th key={p.start}>{p.name_ne}</th>
            ))}
          </tr>
          {["वर्ष", "मास", "दिन"].map((label, part) => (
            <tr key={label}>
              <th>{label}</th>
              {round.map((p) => (
                <td key={p.start}>{ne(p.end.slice(0, 10).split("-")[part])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

function China({ chart, city, names }: { chart: Kundali; city: City; names: People }) {
  const { lagna, grahas, panchanga, bs, eras, udaya, lunar_month: lunar } = chart;
  const [sun, moon] = grahas;
  const tithi = panchanga.tithi[0];
  const a = avakahada(moon.nakshatra.id, moon.pada, moon.rashi.id);
  const blank = "..............................";
  const [year, month, dayOfMonth] = chart.birth.slice(0, 10).split("-");
  const [hour, minute] = clock(chart.birth).split(":");
  const points: (Placement & { id: number; speed: number | null; combust: boolean })[] = [
    ...grahas,
    { ...lagna, id: 0, speed: null, combust: false },
  ];
  const paksha = (t: typeof tithi) => `${t.paksha?.name_ne} ${t.name_ne}`;

  return (
    <article>
      <div className="china-deity">
        <img src="/china/kalash.svg" alt="" width={54} height={72} />
        <img src="/china/ganesh.svg" alt="श्री गणेश" width={130} height={141} />
        <img src="/china/kalash.svg" alt="" width={54} height={72} />
      </div>
      <Banner>श्री मङ्गलमूर्तये नमः</Banner>
      <div className="china-shlokas">
        <p>आदित्याद्या ग्रहाः सर्वे सनक्षत्राः सराशयः । दीर्घमायुः प्रयच्छन्तु यस्यैषा जन्मपत्रिका ॥१॥</p>
        <p>एकदन्तो महाबुद्धिः सर्वज्ञो गणनायकः । सर्वसिद्धिकरो देवो गौरीपुत्रो विनायकः ॥२॥</p>
        <p>ब्रह्मा करोतु दीर्घायुं विष्णुः कुर्याच्च सम्पदम् । हरो रक्षतु गात्राणि यस्यैषा जन्मपत्रिका ॥३॥</p>
        <p>
          उमा गौरी शिवा दुर्गा भद्रा भगवती तथा । कुलदेव्याथ चामुण्डा रक्षतां{" "}
          {names.child === "पुत्र" ? "बालकं" : "बालिकां"} सदा ॥४॥
        </p>
      </div>

      <p className="china-text">
        श्री शालिवाहनीय शाके <V>{ne(eras.shaka_samvat)}</V> श्री विक्रमादित्य संवत् <V>{ne(bs.year)}</V> साल नेपाल संवत्{" "}
        <V>{ne(eras.nepal_sambat)}</V> <V>{chart.samvatsara.name_ne}</V> नाम संवत्सरे श्री सूर्ये{" "}
        <V>{`${ayana(sun.rashi.id)}े`}</V> <V>{ritu(sun.rashi.id)}</V> ऋतौ{" "}
        <V>
          {lunar.adhik && "अधिक "}
          {lunar.name_ne}
        </V>{" "}
        मासे <V>{udaya.tithi.paksha?.name_ne}</V> पक्षे <V>{weekdaysNe[chart.vara.id - 1]}</V> वासरे{" "}
        <V>{udaya.tithi.name_ne}</V> तिथौ <V>{ghati(udaya.tithi.ends_after_sunrise)}</V> जन्म तिथौ <V>{paksha(tithi)}</V>,{" "}
        <V>{udaya.nakshatra.name_ne}</V> नक्षत्रे <V>{ghati(udaya.nakshatra.ends_after_sunrise)}</V> जन्म नक्षत्रे{" "}
        <V>{moon.nakshatra.name_ne}</V>, नक्षत्रस्य भुक्त <V>{ghati(chart.nakshatra_bhukta)}</V> भभोग{" "}
        <V>{ghati(chart.nakshatra_bhabhoga)}</V>, <V>{udaya.yoga.name_ne}</V> योगे{" "}
        <V>{ghati(udaya.yoga.ends_after_sunrise)}</V> जन्म योगे <V>{panchanga.yoga[0].name_ne}</V> जन्म करणे{" "}
        <V>{panchanga.karana[0].name_ne}</V> जायते पञ्चाङ्गम् । अथ सौरमानेन <V>{bs.month_name_ne}</V> मासे
        सूर्यसंक्रमाद् <V>{ne(bs.day)}</V> दिन गते तदनुसार (Date of Birth) तारिका <V>{ne(dayOfMonth)}</V> मास{" "}
        <V>{ne(month)}</V> सन् <V>{ne(year)}</V>, अत्र <V>{weekdaysNe[chart.vara.id - 1]}</V> वासरे
        श्रीसूर्योदयादिष्ट <V>{ghati(chart.ishta_kaal)}</V> समये (<V>{ne(hour)}</V> घण्टा <V>{ne(minute)}</V> मिनेट)
        सूर्योदय <V>{ne(clock(chart.sunrise))}</V> दिनमान <V>{ghati(chart.dinaman)}</V> तथा जन्म समये{" "}
        <V>{lagna.rashi.name_ne}</V> लग्नोदये <V>{lagna.navamsa_rashi.name_ne}</V> नवमांशे{" "}
        <V>{moon.rashi.name_ne}</V> राशिगते चन्द्रमसि, एवंविधे पञ्चाङ्गशुद्धौ शुभ पुण्य तिथौ शुभ मुहूर्त वेलायां
        श्रीमद्ब्रह्मणो द्वितीये परार्धे जम्बूद्वीपे भरतखण्डे हिमवत्‌दक्षिणपार्श्वे नेपाल देशे <V>{city.name}</V> स्थाने (अक्षांश{" "}
        <V>{arc(city.lat)}</V> देशान्तर <V>{arc(city.lon)}</V>) निवसतः <V>{names.gotra || blank}</V> गोत्रोत्पन्नस्य
        श्रीमतः <V>{names.grandfather || blank}</V> तस्यात्मजस्य श्रीमतः <V>{names.father || blank}</V> तस्य
        पतिव्रताधर्मपरायणायाः श्रीमत्याः <V>{names.mother || blank}</V> नाम्नी देव्याः सुवर्णमय कुक्षौ{" "}
        <V>{names.child}</V> रत्नम् अजीजनत् । अस्य होराशास्त्र प्रमाणेन <V>{moon.nakshatra.name_ne}</V> नक्षत्रस्य{" "}
        <V>{ne(moon.pada)}</V> चरणत्वेन &lsquo;<V>{a.syllable}</V>&rsquo; काराक्षरस्य <V>{a.yoni}</V> योनिः{" "}
        <V>{a.nadi}</V> नाडी <V>{a.gana}</V> गणः <V>{a.varna}</V> वर्णः <V>{varga(a.syllable)}</V> वर्गः, राशि स्वामी{" "}
        <V>{a.lord}</V>, श्री <V>{names.name || blank}</V> चिरञ्जीवी शुभ नाम प्रतिष्ठितम् । स च देवद्विज प्रसादाद्
        दीर्घायुः भूयात् ॥
      </p>

      <Banner>जन्मकालका ग्रहस्पष्ट</Banner>
      <table>
        <thead>
          <tr>
            <th>ग्रह</th>
            {points.map((p) => (
              <th key={p.id}>{marks[p.id]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(
            [
              ["राशि", (p) => ne(p.rashi.id - 1)],
              ["अंश", (p) => ne(dms(p.degree_in_rashi)[0])],
              ["कला", (p) => ne(dms(p.degree_in_rashi)[1])],
              ["विकला", (p) => ne(dms(p.degree_in_rashi)[2])],
              ["व.मा.", (p) => (p.speed === null ? "—" : p.speed < 0 ? "व." : "मा.")],
              ["उ.अ.", (p) => ([0, 1, 8, 9].includes(p.id) ? "—" : p.combust ? "अ." : "उ.")],
            ] as [string, (p: (typeof points)[number]) => string][]
          ).map(([label, value]) => (
            <tr key={label}>
              <th>{label}</th>
              {points.map((p) => (
                <td key={p.id}>{value(p)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="china-wheels">
        <ChinaWheel centre="लग्न" lagnaSign={lagna.rashi.id} placed={grahas} />
        <ChinaWheel centre="राशि" lagnaSign={moon.rashi.id} placed={fromMoon(grahas, moon.rashi.id)} />
      </div>

      <Banner>अथ विंशोत्तरी महादशाचक्रम्</Banner>
      <DashaGrid periods={chart.vimshottari} columns={9} />
      <Banner>अथ त्रिभागी महादशाचक्रम्</Banner>
      <DashaGrid periods={chart.tribhagi} columns={9} />
      <Banner>अथ योगिनी महादशाचक्रम्</Banner>
      <DashaGrid periods={chart.yogini} columns={8} />

      <footer>
        <p>॥ शुभम् भवतु ॥</p>
        <p className="china-sign">
          <span>ज्योतिषी: {names.jyotishi || "...................."}</span>
          <span>हस्ताक्षर: ....................</span>
        </p>
        <p className="china-note">
          कम्प्युटर गणनाबाट तयार: ग्रह आधुनिक (दृक्), दशा समाप्ति मिति ई.सं.। धार्मिक कार्यमा प्रयोग गर्नुअघि ज्योतिषीबाट रुजु
          गराउनुहोस्।
        </p>
      </footer>
    </article>
  );
}
