import { useTranslations } from "next-intl";
import { useState } from "react";
import type { Kundali } from "@/lib/api/types";
import type { Place } from "@/lib/places";
import { degreesMinutes, tithiName } from "@/lib/format";
import { DashaSection } from "./dasha-list";
import { FactList } from "@/components/fact-list";
import { GrahaTable } from "@/components/graha-table";
import { KundaliChart } from "./kundali-chart";
import { GrahaDetails, StrengthView } from "./kundali-analysis";
import { PhalaView } from "./kundali-phala";
import { ChinaPrint } from "@/features/documents/kundali-china";

const tabs = ["chart", "graha", "dasha", "strength", "phala"] as const;
const names = { chart: "tabChart", graha: "tabGraha", dasha: "tabDasha", strength: "tabStrength", phala: "tabPhala" } as const;

export function KundaliResult({ chart, city }: { chart: Kundali; city: Place }) {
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
      <ChinaPrint chart={chart} city={city} />
      <div role="group" aria-label={t("view")} className="np-seg self-start">
        {tabs.filter((id) => (id !== "strength" && id !== "phala") || chart.analysis).map((id) => (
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
      {tab === "graha" && (
        <>
          <GrahaTable grahas={grahas} houses />
          {chart.analysis && <GrahaDetails chart={chart} />}
        </>
      )}
      {tab === "strength" && <StrengthView chart={chart} />}
      {tab === "phala" && <PhalaView chart={chart} />}
      {(tab === "graha" || tab === "strength") && chart.analysis && <p className="np-muted">{t("analysisNote")}</p>}
      {tab === "dasha" && (
        <DashaSection chart={chart} />
      )}
      <p className="np-muted">{t("note")}</p>
    </div>
  );
}
