import { useLocale, useTranslations } from "next-intl";
import { FactList } from "@/components/fact-list";
import type { Element, GhadiPala, Kundali } from "@/lib/api/types";
import { clock, clockOn, degreesMinutes, localDigits, tithiName } from "@/lib/format";

/** The panchanga of the birth. Every value is the server's; nothing is worked out here. */
export function BirthPanchanga({ chart }: { chart: Kundali }) {
  const t = useTranslations("kundali");
  const lang = useLocale();
  const date = chart.birth.slice(0, 10);
  const moon = chart.grahas[1];
  const { lagna, panchanga, udaya } = chart;
  const digits = (value: number | string) => localDigits(value, lang);
  const time = (iso: string) => digits(clockOn(iso, date, { next: t("nextDay"), previous: t("previousDay") }));
  const until = (element: Element) => t("until", { time: time(element.end) });
  const ghadi = (value: GhadiPala) => `${digits(value.ghadi)}:${digits(String(value.pala).padStart(2, "0"))} ${t("ghadi")}`;
  const [tithi, nakshatra, yoga, karana] = [panchanga.tithi[0], panchanga.nakshatra[0], panchanga.yoga[0], panchanga.karana[0]];
  const groups: (readonly [string, string])[][] = [
    [
      [t("bsDate"), digits(chart.bs.date)],
      [t("adDate"), digits(date)],
      [t("time"), digits(clock(chart.birth))],
      [t("weekday"), chart.vara.name],
      [t("samvatsara"), chart.samvatsara.name],
      [t("shaka"), digits(chart.eras.shaka_samvat)],
      [t("nepalSambat"), digits(chart.eras.nepal_sambat)],
      [t("solarMonth"), chart.bs.month_name],
      [t("lunarMonth"), chart.lunar_month.adhik ? t("adhik", { month: chart.lunar_month.name }) : chart.lunar_month.name],
    ],
    [
      [t("tithi"), `${tithiName(tithi)} · ${until(tithi)}`],
      [t("nakshatra"), `${t("pada", { nakshatra: moon.nakshatra.name, pada: digits(moon.pada) })} · ${until(nakshatra)}`],
      [t("yoga"), `${yoga.name} · ${until(yoga)}`],
      [t("karana"), `${karana.name} · ${until(karana)}`],
      [t("moonSign"), moon.rashi.name],
      [t("sunSign"), chart.grahas[0].rashi.name],
      [t("lagna"), `${lagna.rashi.name} ${digits(degreesMinutes(lagna.degree_in_rashi))}`],
    ],
    [
      [t("udayaTithi"), tithiName(udaya.tithi)],
      [t("udayaNakshatra"), udaya.nakshatra.name],
      [t("udayaYoga"), udaya.yoga.name],
    ],
    [
      [t("sunrise"), time(chart.sunrise)],
      [t("sunset"), time(chart.sunset)],
      [t("ishtaKaal"), ghadi(chart.ishta_kaal)],
      [t("dinaman"), ghadi(chart.dinaman)],
      [t("bhayat"), ghadi(chart.nakshatra_bhukta)],
      [t("bhabhoga"), ghadi(chart.nakshatra_bhabhoga)],
      ...(chart.ayanamsa === undefined ? [] : [[t("ayanamsa"), digits(degreesMinutes(chart.ayanamsa))] as const]),
      ...(chart.ahargana === undefined ? [] : [[t("ahargana"), digits(chart.ahargana)] as const]),
      ...(chart.paya ? [[t("paya"), chart.paya.name] as const] : []),
    ],
  ];
  return (
    <section aria-label={t("tabPanchanga")} className="flex flex-col gap-4">
      {groups.map((items) => (
        <FactList key={items[0][0]} items={items} />
      ))}
    </section>
  );
}
