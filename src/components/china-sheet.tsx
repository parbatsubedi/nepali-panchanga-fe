/* eslint-disable @next/next/no-img-element -- a printed drawing, loaded at once at a fixed size */
import type { Period, Placement } from "@/lib/api/types";
import { avakahada, ayana, dms, fromMoon, ritu, varga } from "@/lib/china";
import { clock, toNepaliDigits as ne, weekdaysNe } from "@/lib/format";
import { arc, blank, ghadi, marks, V, type ChinaProps } from "./china-parts";
import { KundaliChart } from "./kundali-chart";

const Ribbon = ({ children }: { children: string }) => <h3 className="china-ribbon">{children}</h3>;

const Swastika = () => (
  <svg viewBox="0 0 40 40" aria-hidden className="china-swastika">
    <path d="M20 4V36M4 20H36M20 4H34M36 20V34M20 36H6M4 20V6" />
    <circle cx="12" cy="12" r="2.5" />
    <circle cx="28" cy="12" r="2.5" />
    <circle cx="12" cy="28" r="2.5" />
    <circle cx="28" cy="28" r="2.5" />
  </svg>
);

/** A period's length as years, months and days of a 365.25-day year of twelve 30-day months. */
function span({ start, end }: Period) {
  const days = Math.round(((Date.parse(end) - Date.parse(start)) / (365.25 * 86_400_000)) * 360);
  return [Math.floor(days / 360), Math.floor(days / 30) % 12, days % 30];
}

/**
 * One dasha: the lords across, then how long each rules (the first, only what is
 * left after birth), a block to each round.
 */
function DashaTable({ periods, columns }: { periods: Period[]; columns: number }) {
  const rounds = Array.from({ length: periods.length / columns }, (_, i) =>
    periods.slice(i * columns, (i + 1) * columns),
  );
  return (
    <table>
      {rounds.map((round) => (
        <tbody key={round[0].start}>
          <tr>
            <th>दशा</th>
            {round.map((p) => (
              <th key={p.start}>{p.name_ne}</th>
            ))}
          </tr>
          {["वर्ष", "मास", "दिन"].map((label, part) => (
            <tr key={label}>
              <th>{label}</th>
              {round.map((p) => (
                <td key={p.start}>{ne(String(span(p)[part]))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

/** The long printed china: red border, swastikas, the filled-in text, then the tables. */
export function ChinaSheet({ chart, city, names }: ChinaProps) {
  const { lagna, grahas, panchanga, bs, eras, udaya, lunar_month: lunar } = chart;
  const [sun, moon] = grahas;
  const tithi = panchanga.tithi[0];
  const a = avakahada(moon.nakshatra.id, moon.pada, moon.rashi.id);
  const [year, month, day] = chart.birth.slice(0, 10).split("-");
  const [hour, minute] = clock(chart.birth).split(":");
  const weekday = weekdaysNe[chart.vara.id - 1];
  const points: (Placement & { id: number; speed: number | null; combust: boolean })[] = [
    { ...lagna, id: 0, speed: null, combust: false },
    ...grahas,
  ];

  return (
    <article>
      <header>
        <div className="china-deity">
          <Swastika />
          <img src="/china/ganesh.svg" alt="श्री गणेश" width={96} height={104} />
          <Swastika />
        </div>
        <Ribbon>श्री मङ्गलमूर्तये नमः</Ribbon>
        <div className="china-shlokas">
          <p>आदित्याद्या ग्रहाः सर्वे सनक्षत्राः सराशयः ।<br />दीर्घमायुः प्रयच्छन्तु यस्यैषा जन्मपत्रिका ॥१॥</p>
          <p>एकदन्तो महाबुद्धिः सर्वज्ञो गणनायकः ।<br />सर्वसिद्धिकरो देवो गौरीपुत्रो विनायकः ॥२॥</p>
          <p>ब्रह्मा करोतु दीर्घायुं विष्णुः कुर्याच्च सम्पदम् ।<br />हरो रक्षतु गात्राणि यस्यैषा जन्मपत्रिका ॥३॥</p>
          <p>
            उमा गौरी शिवा दुर्गा भद्रा भगवती तथा ।<br />
            कुलदेव्याथ चामुण्डा रक्षतां {names.child === "पुत्र" ? "बालकं" : "बालिकां"} सदा ॥४॥
          </p>
        </div>
      </header>

      <p className="china-text">
        श्री शालिवाहनीय शाके <V>{ne(eras.shaka_samvat)}</V> श्री विक्रमादित्य संवत् <V>{ne(bs.year)}</V> साल नेपाल संवत्{" "}
        <V>{ne(eras.nepal_sambat)}</V> <V>{chart.samvatsara.name_ne}</V> नाम संवत्सरे श्री सूर्ये{" "}
        <V>{`${ayana(sun.rashi.id)}े`}</V> <V>{ritu(sun.rashi.id)}</V> ऋतौ{" "}
        <V>
          {lunar.adhik && "अधिक "}
          {lunar.name_ne}
        </V>{" "}
        मासे <V>{udaya.tithi.paksha?.name_ne}</V> पक्षे <V>{weekday}</V> वासरे <V>{udaya.tithi.name_ne}</V> तिथौ{" "}
        <V>{ghadi(udaya.tithi.ends_after_sunrise)}</V> जन्म तिथौ{" "}
        <V>
          {tithi.paksha?.name_ne} {tithi.name_ne}
        </V>
        , <V>{udaya.nakshatra.name_ne}</V> नक्षत्रे <V>{ghadi(udaya.nakshatra.ends_after_sunrise)}</V> जन्म नक्षत्रे{" "}
        <V>{moon.nakshatra.name_ne}</V>, नक्षत्रस्य भुक्त <V>{ghadi(chart.nakshatra_bhukta)}</V> भभोग{" "}
        <V>{ghadi(chart.nakshatra_bhabhoga)}</V>, <V>{udaya.yoga.name_ne}</V> योगे{" "}
        <V>{ghadi(udaya.yoga.ends_after_sunrise)}</V> जन्म योगे <V>{panchanga.yoga[0].name_ne}</V> जन्म करणे{" "}
        <V>{panchanga.karana[0].name_ne}</V> जायते पञ्चाङ्गम् । अथ सौरमानेन <V>{bs.month_name_ne}</V> मासे
        सूर्यसंक्रमाद् <V>{ne(bs.day)}</V> दिन गते तदनुसार (Date of Birth) तारिका <V>{ne(day)}</V> मास <V>{ne(month)}</V>{" "}
        सन् <V>{ne(year)}</V>, अत्र <V>{weekday}</V> वासरे श्रीसूर्योदयादिष्ट <V>{ghadi(chart.ishta_kaal)}</V> समये (
        <V>{ne(hour)}</V> घण्टा <V>{ne(minute)}</V> मिनेट) सूर्योदय <V>{ne(clock(chart.sunrise))}</V> दिनमान{" "}
        <V>{ghadi(chart.dinaman)}</V> तथा जन्म समये <V>{lagna.rashi.name_ne}</V> लग्नोदये{" "}
        <V>{lagna.navamsa_rashi.name_ne}</V> नवमांशे <V>{moon.rashi.name_ne}</V> राशिगते चन्द्रमसि, एवंविधे
        पञ्चाङ्गशुद्धौ शुभ पुण्य तिथौ शुभ मुहूर्त वेलायां श्रीमद्ब्रह्मणो द्वितीये परार्धे जम्बूद्वीपे भरतखण्डे
        हिमवत्‌दक्षिणपार्श्वे नेपाल देशे <V>{names.address || city.name}</V> स्थाने (अक्षांश <V>{arc(city.lat)}</V> देशान्तर{" "}
        <V>{arc(city.lon)}</V>) निवसतः <V>{names.gotra || blank}</V> गोत्रोत्पन्नस्य श्रीमतः{" "}
        <V>{names.grandfather || blank}</V> तस्यात्मजस्य श्रीमतः <V>{names.father || blank}</V> तस्य पतिव्रताधर्मपरायणायाः
        श्रीमत्याः <V>{names.mother || blank}</V> नाम्नी देव्याः सुवर्णमय कुक्षौ <V>{names.child}</V> रत्नम् अजीजनत् । अस्य
        होराशास्त्र प्रमाणेन <V>{moon.nakshatra.name_ne}</V> नक्षत्रस्य <V>{ne(moon.pada)}</V> चरणत्वेन &lsquo;
        <V>{a.syllable}</V>&rsquo; काराक्षरस्य <V>{a.yoni}</V> योनिः <V>{a.nadi}</V> नाडी <V>{a.gana}</V> गणः{" "}
        <V>{a.varna}</V> वर्णः <V>{varga(a.syllable)}</V> वर्गः, राशि स्वामी <V>{a.lord}</V>, श्री{" "}
        <V>{names.name || blank}</V> चिरञ्जीवी शुभ नाम प्रतिष्ठितम् । स च देवद्विज प्रसादाद् दीर्घायुः भूयात् ॥
      </p>

      <Ribbon>ॐ जन्मकालका ग्रहस्पष्ट ॐ</Ribbon>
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
                <td key={p.id} data-graha={`${marks[p.id]}-${label}`}>
                  {value(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <Ribbon>अथ जन्मकुण्डली</Ribbon>
      <div className="china-squares">
        {(
          [
            ["लग्न", lagna.rashi.id, grahas],
            ["राशि", moon.rashi.id, fromMoon(grahas, moon.rashi.id)],
            ["नवमांश", lagna.navamsa_rashi.id, grahas.map((g) => ({ id: g.id, house: g.navamsa_house }))],
            ["सूर्य", sun.rashi.id, fromMoon(grahas, sun.rashi.id)],
          ] as const
        ).map(([title, sign, placed]) => (
          <KundaliChart key={title} title={title} lagnaSign={sign} placed={[...placed]} />
        ))}
      </div>

      <Ribbon>अथ विंशोत्तरी महादशाचक्रम्</Ribbon>
      <DashaTable periods={chart.vimshottari} columns={9} />
      <Ribbon>अथ त्रिभागी महादशाचक्रम्</Ribbon>
      <DashaTable periods={chart.tribhagi} columns={9} />
      <Ribbon>अथ योगिनी महादशाचक्रम्</Ribbon>
      <DashaTable periods={chart.yogini} columns={8} />

      <footer>
        <p className="china-closing">
          न मया धारिता शङ्कुर्घटिका नैव साधिता ।<br />
          परोपदेशवेलायां लिखिता जन्मपत्रिका ॥
        </p>
        <div className="china-office">
          <p>
            ज्योतिषी: {names.jyotishi || "...................."}
            <br />
            ठेगाना: {names.contact || "...................."}
            <br />
            हस्ताक्षर: ....................
          </p>
          <p>
            पात्रोसेतु
            <br />
            कम्प्युटर गणनाबाट तयार (ग्रह आधुनिक दृक्, पञ्चाङ्ग र दशा सूर्यसिद्धान्त)। प्रयोग गर्नुअघि ज्योतिषीबाट रुजु गराउनुहोस्।
          </p>
        </div>
      </footer>
    </article>
  );
}
