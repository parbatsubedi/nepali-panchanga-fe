"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import text from "@/content/phala.json";
import type { Kundali } from "@/lib/api/types";
import { FactList } from "@/components/fact-list";

/** A short reading: favourable things, the running dasha and each subject's house. The text is Nepali. */
export function PhalaView({ chart }: { chart: Kundali }) {
  const t = useTranslations("kundali");
  const [now] = useState(() => Date.now());
  const { analysis } = chart;
  if (!analysis) return null;
  const states = analysis.grahas.slice(0, 7);
  const owns = (i: number, houses: number[]) => states[i].owns.some((house) => houses.includes(house));
  // Lords of the 1st, 5th and 9th are favourable; lords of the 6th, 8th and 12th
  // that are not also one of those are not.
  const good = states.map((_, i) => i).filter((i) => owns(i, [1, 5, 9]));
  const bad = states.map((_, i) => i).filter((i) => !good.includes(i) && owns(i, [6, 8, 12]));
  const order = [...analysis.strength.bhavas].sort((a, b) => b.total - a.total).map((house) => house.house);
  const running = chart.vimshottari.filter((p) => Date.parse(p.start) <= now && now < Date.parse(p.end));
  const labels = [t("number"), t("colour"), t("gem"), t("dayName")];
  return (
    <section className="flex max-w-[65ch] flex-col gap-4">
      <p className="np-muted" lang="ne">
        {text.note}
      </p>
      {([["shubha", good], ["ashubha", bad]] as const).map(([title, grahas]) => (
        <div key={title}>
          <h2 className="np-h2">{t(title)}</h2>
          <FactList
            items={labels.map((label, part) => [label, grahas.map((i) => text.grahas[i][part]).join(", ")] as [string, string])}
          />
        </div>
      ))}
      {running.map((period) => (
        <div key={period.id}>
          <h2 className="np-h2">{t("runningDasha", { name: period.name })}</h2>
          <p lang="ne">{text.dasha[period.id - 1]}</p>
        </div>
      ))}
      <div>
        <h2 className="np-h2">{t("byTopic")}</h2>
        <FactList
          items={text.topics.map(([house, subject]) => {
            const rank = order.indexOf(Number(house));
            return [String(subject), t(rank < 4 ? "topicStrong" : rank < 8 ? "topicMid" : "topicWeak")] as [string, string];
          })}
        />
      </div>
    </section>
  );
}
