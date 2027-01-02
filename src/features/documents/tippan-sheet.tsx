/* eslint-disable @next/next/no-img-element -- a printed drawing, loaded at once at a fixed size */
import { useLocale, useTranslations } from "next-intl";
import { KundaliChart } from "@/features/kundali/kundali-chart";
import type { GhadiPala, Period } from "@/lib/api/types";
import { clock, degreesMinutes, localDigits } from "@/lib/format";
import { arc, type ChinaProps } from "./china-parts";
import { avakahada, varga } from "./china";

/** Label and value, two pairs to a row. */
function Pairs({ items }: { items: [string, string][] }) {
  return (
    <table>
      <tbody>
        {Array.from({ length: Math.ceil(items.length / 2) }, (_, row) => (
          <tr key={row}>
            {items.slice(row * 2, row * 2 + 2).flatMap(([label, value]) => [
              <th key={label}>{label}</th>,
              <td key={`${label}-value`}>{value}</td>,
            ])}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The टिपन: the chart on one page. */
export function TippanSheet({ chart, city, names }: ChinaProps) {
  const t = useTranslations("tippanSheet");
  const sheet = useTranslations("chinaSheet");
  const say = useTranslations();
  const lang = useLocale();
  const ne = (value: number | string) => localDigits(value, lang);
  const ghadi = (time: GhadiPala) => sheet("duration", { ghadi: ne(time.ghadi), pala: ne(time.pala) });
  const { lagna, grahas, panchanga, udaya, bs } = chart;
  const moon = grahas[1];
  const tithi = panchanga.tithi[0];
  const a = avakahada(moon.nakshatra.id, moon.pada, moon.rashi.id);
  const named = (value: string) => value || "—";
  const born = Date.parse(chart.birth);
  const shubha = chart.reading?.shubha;
  const ghat = chart.reading?.ghat ?? [];
  const { ahargana, ayanamsa, paya, bhagyank, vashya } = chart;
  // The lords, and for each the years after the birth at which it ends.
  const dasha = (title: string, periods: Period[]) => (
    <>
      <h3 className="china-ribbon">
        {title} ({t("years")})
      </h3>
      <table>
        <tbody>
          <tr>
            {periods.map((p) => (
              <th key={p.start + p.end}>{p.name}</th>
            ))}
          </tr>
          <tr>
            {periods.map((p) => (
              <td key={p.start + p.end}>{ne(Math.floor((Date.parse(p.end) - born) / (365.25 * 86_400_000)))}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </>
  );
  return (
    <article>
      <header>
        <div className="china-deity justify-center">
          <img src="/china/ganesh.svg" alt={sheet("ganesh")} width={72} height={78} />
        </div>
        <h3 className="china-ribbon">{t("invocation")}</h3>
      </header>
      <Pairs
        items={[
          [t("name"), named(names.name)],
          [t("gender"), t(names.child)],
          [t("garbha"), names.garbha ? say(`garbhaOrdinals.${names.garbha}` as "garbhaOrdinals.1") : "—"],
          [t("time"), ne(clock(chart.birth))],
          [t("zone"), `UTC ${ne(chart.birth.slice(-6))}`],
          [t("bsDate"), ne(bs.date)],
          [t("adDate"), chart.birth.slice(0, 10)],
          [t("lat"), arc(city.lat, lang)],
          [t("lon"), arc(city.lon, lang)],
        ]}
      />
      <h3 className="china-ribbon">{t("panchanga")}</h3>
      <Pairs
        items={[
          [t("lunarMonth"), chart.lunar_month.name],
          [t("solarMonth"), bs.month_name],
          [t("udayaTithi"), udaya.tithi.name],
          [t("birthTithi"), `${tithi.paksha?.name ?? ""} ${tithi.name}`],
          [t("udayaNakshatra"), udaya.nakshatra.name],
          [t("birthNakshatra"), moon.nakshatra.name],
          [t("udayaYoga"), udaya.yoga.name],
          [t("birthYoga"), panchanga.yoga[0].name],
          [t("karana"), panchanga.karana[0].name],
          [t("weekday"), t("weekdayValue", { day: say(`weekdays.${chart.vara.id - 1}` as "weekdays.0") })],
          [t("ishta"), ghadi(chart.ishta_kaal)],
          [t("samvatsara"), chart.samvatsara.name],
          [t("bhukta"), ghadi(chart.nakshatra_bhukta)],
          [t("bhabhoga"), ghadi(chart.nakshatra_bhabhoga)],
          [t("sunrise"), ne(clock(chart.sunrise))],
          [t("sunset"), ne(clock(chart.sunset))],
          ...(ahargana === undefined ? [] : [[t("ahargana"), ne(ahargana)] as [string, string]]),
          ...(ayanamsa === undefined ? [] : [[t("ayanamsa"), ne(degreesMinutes(ayanamsa))] as [string, string]]),
          ...(paya ? [[t("paya"), paya.name] as [string, string]] : []),
        ]}
      />
      {shubha && (
        <>
          <h3 className="china-ribbon">{t("shubha")}</h3>
          <Pairs
            items={[
              ...(bhagyank === undefined ? [] : [[t("bhagyank"), ne(bhagyank)] as [string, string]]),
              [t("shubhaNumber"), shubha.numbers],
              [t("shubhaColour"), shubha.colours],
              [t("shubhaGem"), shubha.gems],
              [t("shubhaDay"), shubha.days],
            ]}
          />
        </>
      )}
      {ghat.length > 0 && (
        <>
          <h3 className="china-ribbon">{t("ghat")}</h3>
          <Pairs items={ghat.map((entry) => [entry.label, entry.value])} />
        </>
      )}
      <h3 className="china-ribbon">{t("avakahada")}</h3>
      <Pairs
        items={[
          [t("syllable"), a.syllable],
          [t("pada"), ne(moon.pada)],
          [t("rashi"), moon.rashi.name],
          [t("lord"), say(`lords.${a.lord}`)],
          [t("yoni"), say(`animals.${a.yoni}`)],
          [t("gana"), say(`gana.${a.gana}`)],
          [t("nadi"), say(`nadi.${a.nadi}`)],
          [t("varga"), say(`animals.${varga(a.syllable)}`)],
          [t("varna"), say(`varna.${a.varna}`)],
          ...(vashya ? [[t("vashya"), vashya.name] as [string, string]] : []),
        ]}
      />
      <div className="china-squares mt-3">
        <KundaliChart title={t("lagnaChart")} lagnaSign={lagna.rashi.id} placed={grahas} />
        <KundaliChart
          title={t("navamsaChart")}
          lagnaSign={lagna.navamsa_rashi.id}
          placed={grahas.map((g) => ({ id: g.id, house: g.navamsa_house }))}
        />
      </div>
      {dasha(t("vimshottari"), chart.vimshottari)}
      {dasha(t("tribhagi"), chart.tribhagi.slice(0, 9))}
      {dasha(t("yogini"), chart.yogini.slice(0, 8))}
      <h3 className="china-ribbon">{t("person")}</h3>
      <Pairs
        items={[
          [t("father"), named(names.father)],
          [t("mother"), named(names.mother)],
          [t("gotra"), named(names.gotra)],
          [t("place"), named(names.address || city.name_ne)],
        ]}
      />
      <p className="china-closing">{sheet(chart.method === "drik" ? "computedDrik" : "computed")}</p>
    </article>
  );
}
