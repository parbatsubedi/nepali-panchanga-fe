import { useTranslations } from "next-intl";
import { useState } from "react";
import type { Kundali } from "@/lib/api/types";
import type { Place } from "@/lib/places";
import { degreesMinutes, tithiName } from "@/lib/format";
import { BirthPanchanga } from "./birth-panchanga";
import { DashaSection } from "./dasha-list";
import { DashaPhalaView } from "./dasha-phala";
import { FactList } from "@/components/fact-list";
import { GrahaTable } from "@/components/graha-table";
import { KundaliChart } from "./kundali-chart";
import { GrahaDetails, StrengthView } from "./kundali-analysis";
import { GocharView, PhalaView, PrashnaView } from "./kundali-reading";
import { ChinaPrint } from "@/features/documents/kundali-china";
import type { People } from "@/features/documents/china-parts";

const tabs = ["chart", "panchanga", "graha", "dasha", "strength", "phala", "dashaPhala", "prashna", "gochar"] as const;
/** What a tab needs from the server beyond the chart itself. */
const needs = { strength: "analysis", phala: "reading", dashaPhala: "reading", prashna: "reading", gochar: "reading" } as const;
const names = {
  chart: "tabChart",
  panchanga: "tabPanchanga",
  graha: "tabGraha",
  dasha: "tabDasha",
  strength: "tabStrength",
  phala: "tabPhala",
  dashaPhala: "dashaPhala",
  prashna: "tabPrashna",
  gochar: "tabGochar",
} as const;

export function KundaliResult({ chart, city, names: people, onPrint }: { chart: Kundali; city: Place; names: People; onPrint: () => void }) {
  const { lagna, grahas, panchanga } = chart;
  const t = useTranslations("kundali");
  const [tab, setTab] = useState<(typeof tabs)[number]>("chart");
  const moon = grahas[1];
  const tithi = panchanga.tithi[0];
  const facts = [
    [t("lagna"), `${lagna.rashi.name} ${degreesMinutes(lagna.degree_in_rashi)}`],
    [t("moonSign"), moon.rashi.name],
    [t("birthNakshatra"), t("pada", { nakshatra: moon.nakshatra.name, pada: moon.pada })],
    [t("tithi"), tithiName(tithi)],
    [t("weekday"), chart.vara.name],
    [t("yoga"), panchanga.yoga[0].name],
    [t("karana"), panchanga.karana[0].name],
  ] as const;
  return (
    <div className="flex flex-col gap-6">
      <ChinaPrint chart={chart} city={city} names={people} onOpen={onPrint} />
      <div role="group" aria-label={t("view")} className="np-seg flex-wrap self-start">
        {tabs.filter((id) => !(id in needs) || chart[needs[id as keyof typeof needs]]).map((id) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>
            {t(names[id])}
          </button>
        ))}
      </div>
      {tab === "chart" && (
        <>
          <div className="grid gap-8 sm:grid-cols-2">
            <KundaliChart title={t("lagnaChart")} lagnaSign={lagna.rashi.id} placed={grahas} />
            <KundaliChart
              title={t("navamsa")}
              lagnaSign={lagna.navamsa_rashi.id}
              placed={grahas.map((g) => ({ id: g.id, house: g.navamsa_house }))}
            />
            {chart.analysis && (
              <KundaliChart
                title={t("bhavaChart")}
                lagnaSign={lagna.rashi.id}
                placed={grahas.map((g, i) => ({ id: g.id, house: chart.analysis!.bhava[i] }))}
              />
            )}
          </div>
          <FactList items={[...facts]} />
        </>
      )}
      {tab === "panchanga" && <BirthPanchanga chart={chart} />}
      {tab === "graha" && (
        <>
          <GrahaTable grahas={grahas} houses />
          {chart.analysis && <GrahaDetails chart={chart} />}
        </>
      )}
      {tab === "strength" && <StrengthView chart={chart} />}
      {chart.reading && tab === "phala" && <PhalaView reading={chart.reading} />}
      {chart.reading && tab === "dashaPhala" && <DashaPhalaView chart={chart} reading={chart.reading} />}
      {chart.reading && tab === "prashna" && <PrashnaView reading={chart.reading} />}
      {chart.reading && tab === "gochar" && <GocharView reading={chart.reading} />}
      {(tab === "graha" || tab === "strength") && chart.analysis && <p className="np-muted">{t("analysisNote")}</p>}
      {tab === "dasha" && (
        <DashaSection chart={chart} />
      )}
      <p className="np-muted">{t(chart.method === "drik" ? "noteDrik" : "note")}</p>
    </div>
  );
}
