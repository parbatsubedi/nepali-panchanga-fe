/* eslint-disable @next/next/no-img-element -- printed drawings, loaded at once at a fixed size */
import type { Period, Placement } from "@/lib/api/types";
import { avakahada, ayana, dms, fromMoon, ghata, localMeanTime, nakshatraLord, ritu, span, varga } from "@/lib/china";
import { clock, toNepaliDigits as ne, weekdaysNe } from "@/lib/format";
import { arc, blank, ghati, marks, V, type ChinaProps } from "./china-parts";
import { KundaliChart } from "./kundali-chart";

const Title = ({ children }: { children: string }) => <h3 className="china-title">{children}</h3>;

/** Years, months and days, stacked as in a dasha table. */
const Stack = ({ value }: { value: readonly number[] }) =>
  value.map((v, i) => (
    <span key={i} className="block">
      {ne(v)}
    </span>
  ));

/**
 * A dasha as printed: the lords across, how long each runs, then the age at
 * which each ends, one row for each round.
 */
function DashaTable({ periods, columns, birth }: { periods: Period[]; columns: number; birth: string }) {
  const first = periods.slice(0, columns);
  const rounds = Array.from({ length: periods.length / columns }, (_, i) => periods.slice(i * columns, (i + 1) * columns));
  const units = <Units />;
  return (
    <table>
      <thead>
        <tr>
          {first.map((p) => (
            <th key={p.start}>{p.name_ne}</th>
          ))}
          <th>दशा</th>
        </tr>
      </thead>
      <tbody>
        <tr className="china-red">
          {first.map((p) => (
            <td key={p.start}>
              <Stack value={span(p.start, p.end)} />
            </td>
          ))}
          <th>{units}</th>
        </tr>
        {rounds.map((round) => (
          <tr key={round[0].start}>
            {round.map((p) => (
              <td key={p.start}>
                <Stack value={span(birth, p.end)} />
              </td>
            ))}
            <th>{units}</th>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Units() {
  return ["वर्ष", "मास", "दिन"].map((u) => (
    <span key={u} className="block">
      {u}
    </span>
  ));
}

/** The newer, colour-printed china. */
export function ChinaNaya({ chart, city, names }: ChinaProps) {
  const { lagna, grahas, panchanga, bs, eras, udaya, lunar_month: lunar } = chart;
  const [sun, moon] = grahas;
  const tithi = panchanga.tithi[0];
  const a = avakahada(moon.nakshatra.id, moon.pada, moon.rashi.id);
  const bad = ghata(moon.rashi.id);
  const [year, , day] = chart.birth.slice(0, 10).split("-");
  const englishMonth = new Intl.DateTimeFormat("ne-NP", { month: "long", timeZone: "UTC" }).format(
    new Date(`${chart.birth.slice(0, 10)}T00:00:00Z`),
  );
  const weekday = weekdaysNe[chart.vara.id - 1];
  const time = clock(chart.birth);
  const rows: (Placement & { id: number; name_ne: string; status: string })[] = [
    { ...lagna, id: 0, name_ne: "लग्न", status: "" },
    ...grahas.map((g) => ({
      ...g,
      status: `${g.speed < 0 ? "वक्री" : "मार्ग"}${[1, 8, 9].includes(g.id) ? "" : g.combust ? " अस्त" : " उदय"}`,
    })),
  ];

  return (
    <article className="china-naya">
      <header className="china-frame">
        <div className="china-deity">
          <img src="/china/kalash.svg" alt="" width={56} height={75} />
          <img src="/china/ganesh.svg" alt="श्री गणेश" width={106} height={115} />
          <img src="/china/kalash.svg" alt="" width={56} height={75} />
        </div>
        <p>श्री मङ्गलमूर्तये नमः</p>
        <p>आदित्याद्या ग्रहाः सर्वे सनक्षत्राः सराशयः ।</p>
        <p>कुर्वन्तु मङ्गलं तस्य यस्यैषा जन्मपत्रिका ॥</p>
      </header>

      <p className="china-text">
        श्रीशालिवाहनीयशाके <V>{ne(eras.shaka_samvat)}</V> श्रीवीरविक्रमादित्य संवत् <V>{ne(bs.year)}</V> नेपाल संवत्{" "}
        <V>{ne(eras.nepal_sambat)}</V> इसवीय सन् <V>{ne(year)}</V> वर्षे <V>{chart.samvatsara.name_ne}</V> नामसंवत्सरे
        श्रीसूर्ये <V>{ayana(sun.rashi.id).replace("ायण", "")}</V> अयने <V>{ritu(sun.rashi.id)}</V> ऋतौ, अथ चान्द्रमानेन{" "}
        <V>
          {lunar.adhik && "अधिक "}
          {lunar.name_ne}
        </V>{" "}
        मासे <V>{udaya.tithi.paksha?.name_ne}</V> पक्षे <V>{weekday}</V> वासरे <V>{udaya.tithi.name_ne}</V> तिथौ,
        घट्यादिः <V>{ghati(udaya.tithi.ends_after_sunrise)}</V> तदुपरि{" "}
        <V>
          {udaya.next_tithi_paksha?.name_ne} {udaya.next_tithi.name_ne}
        </V>{" "}
        तिथौ <V>{udaya.nakshatra.name_ne}</V> नक्षत्रघट्यादिः <V>{ghati(udaya.nakshatra.ends_after_sunrise)}</V> तदुपरि{" "}
        <V>{udaya.next_nakshatra.name_ne}</V>, <V>{moon.nakshatra.name_ne}</V> नक्षत्रस्य जन्मसमये भुक्तघट्यादिः{" "}
        <V>{ghati(chart.nakshatra_bhukta)}</V> भभोगघट्यादिः <V>{ghati(chart.nakshatra_bhabhoga)}</V> प्रसङ्गादतः{" "}
        <V>{udaya.yoga.name_ne}</V> योगे <V>{ghati(udaya.yoga.ends_after_sunrise)}</V>, तात्कालिक{" "}
        <V>{panchanga.yoga[0].name_ne}</V> योगे <V>{panchanga.karana[0].name_ne}</V> करणे जन्मतिथिः <V>{tithi.name_ne}</V>{" "}
        इति पञ्चाङ्ग । अथ सौरमानेन मासोत्तमे <V>{bs.month_name_ne}</V> मासे सूर्यसंक्रमाद् गतदिनेषु <V>{ne(bs.day)}</V>{" "}
        तदनुसार (ईसवीयमास <V>{englishMonth}</V> तारिक <V>{ne(Number(day))}</V>) अत्र <V>{weekday}</V> वासरे प्रामाणिक
        समयानुसारेण <V>{ne(time)}</V> श्रीसूर्योदयादिष्टघट्यादिः <V>{ghati(chart.ishta_kaal)}</V> दिनमान{" "}
        <V>{ghati(chart.dinaman)}</V> तदा जन्मसमये <V>{lagna.rashi.name_ne}</V> लग्नोदये{" "}
        <V>{lagna.navamsa_rashi.name_ne}</V> नवमांशके <V>{moon.rashi.name_ne}</V> राशिगते चन्द्रमसि एवंविधे पञ्चाङ्गशुद्धे{" "}
        <V>नेपाल</V> देशे <V>{names.address || city.name}</V> (जन्मस्थान <V>{city.name}</V> यत्राक्षांश{" "}
        <V>{arc(city.lat)}</V> उ. देशान्तर <V>{arc(city.lon)}</V> पू. मानक समय <V>+५:४५</V> स्थानीय जन्मसमय{" "}
        <V>{ne(localMeanTime(time, Number(city.lon)))}</V>) निवसतः <V>{names.gotra || blank}</V> गोत्रोत्पन्नस्य श्रीमतः{" "}
        <V>{names.grandfather || blank}</V> तस्यात्मजस्य श्रीमतः <V>{names.father || blank}</V> तस्य कुलोचित विवाहिता
        भार्यायाः श्रीमत्याः <V>{names.mother || blank}</V> नाम्नीदेव्याः गर्भे <V>{names.child}</V> रत्नमजीजनत् । अस्य
        होराशास्त्रप्रमाणेन <V>{moon.nakshatra.name_ne}</V> नक्षत्रस्य <V>{ne(moon.pada)}</V> चरणस्य &lsquo;
        <V>{a.syllable}</V>&rsquo; काराक्षरस्य <V>{a.yoni}</V> योनिः <V>{a.nadi}</V> नाडी <V>{a.gana}</V> गणः{" "}
        <V>{varga(a.syllable)}</V> वर्गः <V>{a.varna}</V> वर्णः <V>{a.lord}</V> राशीशः श्री <V>{names.name || blank}</V>{" "}
        इति चिरञ्जीवी शुभनाम प्रतिष्ठितम् । स च देवद्विजाशीर्वादैर्दीर्घमायुर्भूयात् । अस्य <V>{moon.rashi.name_ne}</V>{" "}
        राशेर्घाताः <V>{bad.tithis}</V> तिथयः, <V>{bad.weekday}</V> वासरः, <V>{bad.nakshatra}</V> नक्षत्रम्,{" "}
        <V>{bad.lagna}</V> लग्नः, <V>{bad.moon}</V> राशिः ।
      </p>

      <Title>एतत्समयजा ग्रहस्पष्टतालिका</Title>
      <table className="china-grahas">
        <thead>
          <tr>
            {["ग्रहाः", "रा", "अं", "क", "वि", "नक्षत्रम्", "नक्षत्रेश", "व.मा.उ.अ."].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const [deg, min, sec] = dms(r.degree_in_rashi);
            return (
              <tr key={r.id} data-graha={marks[r.id]}>
                <td>{r.name_ne}</td>
                <td>{ne(r.rashi.id - 1)}</td>
                <td>{ne(deg)}</td>
                <td>{ne(min)}</td>
                <td>{ne(sec)}</td>
                <td>{r.nakshatra.name_ne}</td>
                <td>{nakshatraLord(r.nakshatra.id)}</td>
                <td>{r.status}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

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

      <Title>अथ भुक्तभोग्यादि विंशोत्तरी महादशा चक्रम्</Title>
      <DashaTable periods={chart.vimshottari} columns={9} birth={chart.birth} />
      <Title>अथ त्रिभागी महादशा चक्रम्</Title>
      <DashaTable periods={chart.tribhagi} columns={9} birth={chart.birth} />
      <Title>अथ योगिनी महादशा चक्रम्</Title>
      <DashaTable periods={chart.yogini} columns={8} birth={chart.birth} />

      <footer>
        <p className="china-closing">
          न मया धारिता शङ्कुर्घटिका नैव साधिता ।<br />
          परोपदेशवेलायां लिखिता जन्मपत्रिका ॥
        </p>
        <p className="china-office">
          <strong>{names.jyotishi || "ज्योतिषी: ...................."}</strong>
          <span className="block">{names.contact || "ठेगाना: ...................."}</span>
        </p>
        <p className="china-note">कम्प्युटर गणनाबाट तयार (ग्रह आधुनिक दृक्)। प्रयोग गर्नुअघि ज्योतिषीबाट रुजु गराउनुहोस्।</p>
      </footer>
    </article>
  );
}
