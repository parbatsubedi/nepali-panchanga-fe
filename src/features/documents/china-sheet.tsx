/* eslint-disable @next/next/no-img-element -- a printed drawing, loaded at once at a fixed size */
import { useLocale, useTranslations } from "next-intl";
import type { GhadiPala, Name, Period, Placement } from "@/lib/api/types";
import { avakahada, ayana, dms, fromMoon, ritu, varga } from "@/features/documents/china";
import { clock, localDigits } from "@/lib/format";
import { arc, blank, V, type ChinaProps } from "./china-parts";
import { KundaliChart } from "@/features/kundali/kundali-chart";

const br = () => <br />;
const v = (chunks: React.ReactNode) => <V>{chunks}</V>;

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
  const t = useTranslations("chinaSheet");
  const lang = useLocale();
  const rounds = Array.from({ length: periods.length / columns }, (_, i) =>
    periods.slice(i * columns, (i + 1) * columns),
  );
  return (
    <table>
      {rounds.map((round) => (
        <tbody key={round[0].start}>
          <tr>
            <th>{t("dasha")}</th>
            {round.map((p) => (
              <th key={p.start}>{p.name}</th>
            ))}
          </tr>
          {[t("years"), t("months"), t("days")].map((label, part) => (
            <tr key={label}>
              <th>{label}</th>
              {round.map((p) => (
                <td key={p.start}>{localDigits(span(p)[part], lang)}</td>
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
  const t = useTranslations("chinaSheet");
  const say = useTranslations();
  const lang = useLocale();
  const ne = (value: number | string) => localDigits(value, lang);
  const ghadi = (time: GhadiPala) => t("duration", { ghadi: ne(time.ghadi), pala: ne(time.pala) });
  const mark = (id: number) => say(`marks.${id}` as "marks.0");
  const paksha = (element: { paksha?: Name; name: string }) => `${element.paksha?.name} ${element.name}`;
  const [sun, moon] = grahas;
  const tithi = panchanga.tithi[0];
  const a = avakahada(moon.nakshatra.id, moon.pada, moon.rashi.id);
  const [year, month, day] = chart.birth.slice(0, 10).split("-");
  const [hour, minute] = clock(chart.birth).split(":");
  const weekday = say(`weekdays.${chart.vara.id - 1}` as "weekdays.0");
  const points: (Placement & { id: number; speed: number | null; combust: boolean })[] = [
    { ...lagna, id: 0, speed: null, combust: false },
    ...grahas,
  ];

  const story = {
    v,
    shaka: ne(eras.shaka_samvat),
    bsYear: ne(bs.year),
    nepalSambat: ne(eras.nepal_sambat),
    samvatsara: chart.samvatsara.name,
    ayana: say(`ayana.${ayana(sun.rashi.id)}`),
    ritu: say(`ritu.${ritu(sun.rashi.id)}`),
    lunarMonth: lunar.adhik ? t("adhikMonth", { month: lunar.name }) : lunar.name,
    udayaPaksha: udaya.tithi.paksha?.name ?? "",
    weekday,
    udayaTithi: udaya.tithi.name,
    udayaTithiEnds: ghadi(udaya.tithi.ends_after_sunrise),
    birthTithi: paksha(tithi),
    udayaNakshatra: udaya.nakshatra.name,
    udayaNakshatraEnds: ghadi(udaya.nakshatra.ends_after_sunrise),
    birthNakshatra: moon.nakshatra.name,
    bhukta: ghadi(chart.nakshatra_bhukta),
    bhabhoga: ghadi(chart.nakshatra_bhabhoga),
    udayaYoga: udaya.yoga.name,
    udayaYogaEnds: ghadi(udaya.yoga.ends_after_sunrise),
    birthYoga: panchanga.yoga[0].name,
    birthKarana: panchanga.karana[0].name,
    bsMonth: bs.month_name,
    bsDay: ne(bs.day),
    day: ne(day),
    month: ne(month),
    year: ne(year),
    ishtaKaal: ghadi(chart.ishta_kaal),
    hour: ne(hour),
    minute: ne(minute),
    sunrise: ne(clock(chart.sunrise)),
    dinaman: ghadi(chart.dinaman),
    lagna: lagna.rashi.name,
    navamsa: lagna.navamsa_rashi.name,
    moonSign: moon.rashi.name,
    address: names.address || city.name_ne,
    lat: arc(city.lat, lang),
    lon: arc(city.lon, lang),
    gotra: names.gotra || blank,
    grandfather: names.grandfather || blank,
    father: names.father || blank,
    mother: names.mother || blank,
    garbha: names.garbha ? say(`garbhaOrdinals.${names.garbha}` as "garbhaOrdinals.1") : blank,
    child: names.child,
    pada: ne(moon.pada),
    syllable: a.syllable,
    yoni: say(`animals.${a.yoni}`),
    nadi: say(`nadi.${a.nadi}`),
    gana: say(`gana.${a.gana}`),
    varna: say(`varna.${a.varna}`),
    vashya: chart.vashya?.name ?? blank,
    varga: say(`animals.${varga(a.syllable)}`),
    lord: say(`lords.${a.lord}`),
    name: names.name || blank,
  };

  return (
    <article>
      <header>
        <div className="china-deity">
          <Swastika />
          <img src="/china/ganesh.svg" alt={t("ganesh")} width={96} height={104} />
          <Swastika />
        </div>
        <Ribbon>{t("invocation")}</Ribbon>
        <div className="china-shlokas">
          <p>{t.rich("verse1", { br })}</p>
          <p>{t.rich("verse2", { br })}</p>
          <p>{t.rich("verse3", { br })}</p>
          <p>{t.rich("verse4", { br, child: names.child })}</p>
        </div>
      </header>

      <p className="china-text">{t.rich("story", story)}</p>
      {chart.reading?.ghat?.length ? (
        <p className="china-text">
          {t("ghatLine", {
            rashi: moon.rashi.name,
            list: chart.reading.ghat.map((entry) => `${entry.label} ${entry.value}`).join(", "),
          })}
        </p>
      ) : null}

      <Ribbon>{t("positions")}</Ribbon>
      <table>
        <thead>
          <tr>
            <th>{t("graha")}</th>
            {points.map((p) => (
              <th key={p.id}>{mark(p.id)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(
            [
              [t("rashi"), (p) => ne(p.rashi.id - 1)],
              [t("degree"), (p) => ne(dms(p.degree_in_rashi)[0])],
              [t("minute"), (p) => ne(dms(p.degree_in_rashi)[1])],
              [t("second"), (p) => ne(dms(p.degree_in_rashi)[2])],
              [t("motion"), (p) => (p.speed === null ? "—" : p.speed < 0 ? t("retrograde") : t("direct"))],
              [t("rising"), (p) => ([0, 1, 8, 9].includes(p.id) ? "—" : p.combust ? t("set") : t("risen"))],
            ] as [string, (p: (typeof points)[number]) => string][]
          ).map(([label, value]) => (
            <tr key={label}>
              <th>{label}</th>
              {points.map((p) => (
                <td key={p.id} data-graha={`${mark(p.id)}-${label}`}>
                  {value(p)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <Ribbon>{t("charts")}</Ribbon>
      <div className="china-squares">
        {(
          [
            [t("lagnaChart"), lagna.rashi.id, grahas],
            [t("moonChart"), moon.rashi.id, fromMoon(grahas, moon.rashi.id)],
            [t("navamsaChart"), lagna.navamsa_rashi.id, grahas.map((g) => ({ id: g.id, house: g.navamsa_house }))],
            [t("sunChart"), sun.rashi.id, fromMoon(grahas, sun.rashi.id)],
          ] as const
        ).map(([title, sign, placed]) => (
          <KundaliChart key={title} title={title} lagnaSign={sign} placed={[...placed]} />
        ))}
        {chart.analysis && (
          <KundaliChart
            title={say("china.bhavaChart")}
            lagnaSign={lagna.rashi.id}
            placed={grahas.map((g, i) => ({ id: g.id, house: chart.analysis!.bhava[i] }))}
          />
        )}
      </div>

      <Ribbon>{t("vimshottari")}</Ribbon>
      <DashaTable periods={chart.vimshottari} columns={9} />
      <Ribbon>{t("tribhagi")}</Ribbon>
      <DashaTable periods={chart.tribhagi} columns={9} />
      <Ribbon>{t("yogini")}</Ribbon>
      <DashaTable periods={chart.yogini} columns={8} />

      <footer>
        <p className="china-closing">{t.rich("closing", { br })}</p>
        <div className="china-office">
          <p>
            {t("astrologer", { name: names.jyotishi || "...................." })}
            <br />
            {t("contact", { contact: names.contact || "...................." })}
            <br />
            {t("signature")}
          </p>
          <p>
            {say("app.brand")}
            <br />
            {t(chart.method === "drik" ? "computedDrik" : "computed")}
          </p>
        </div>
      </footer>
    </article>
  );
}
