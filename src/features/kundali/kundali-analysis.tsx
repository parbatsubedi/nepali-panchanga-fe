"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import type { Kundali } from "@/lib/api/types";
import { localDigits } from "@/lib/format";
import { FactList } from "@/components/fact-list";

/** A table that scrolls sideways rather than the page. */
function Grid({ label, head, rows }: { label: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="np-table whitespace-nowrap tabular-nums">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...rest]) => (
            <tr key={first}>
              <th scope="row">{first}</th>
              {rest.map((value, i) => (
                <td key={i}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function GrahaDetails({ chart }: { chart: Kundali }) {
  const t = useTranslations("kundali");
  const lang = useLocale();
  const states = chart.analysis!.grahas;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="np-h2">{t("grahaDetails")}</h2>
      <Grid
        label={t("grahaDetails")}
        head={["", t("karaka"), t("avastha"), t("dignity"), t("motion"), t("lordOf")]}
        rows={chart.grahas.map((graha, i) => [
          graha.name,
          states[i].karaka?.name ?? "—",
          states[i].avastha.name,
          states[i].dignity?.name ?? "—",
          // The Sun and the nodes neither rise nor set in this sense.
          [
            t(graha.retrograde ? "retrogradeMotion" : "directMotion"),
            ...([1, 8, 9].includes(graha.id) ? [] : [t(graha.combust ? "combust" : "rising")]),
          ].join(", "),
          states[i].owns.map((house) => localDigits(house, lang)).join(", ") || "—",
        ])}
      />
    </section>
  );
}

const views = ["summary", "grahaBala", "bhavaBala", "ashtakavarga", "varga"] as const;
const parts = ["sthana", "dig", "kala", "cheshta", "naisargika", "drik", "total"] as const;

/** Shadbala, bhava bala, ashtakavarga and the sixteen vargas. */
export function StrengthView({ chart }: { chart: Kundali }) {
  const t = useTranslations("kundali");
  const lang = useLocale();
  const [view, setView] = useState<(typeof views)[number]>("summary");
  const [division, setDivision] = useState(1);
  const { analysis, grahas, lagna } = chart;
  if (!analysis) return null;
  const ne = (value: number | string) => localDigits(value, lang);
  const rupas = (virupas: number) => ne((virupas / 60).toFixed(2));
  const balas = analysis.strength.grahas;
  // The seven with a strength, strongest first against what each needs.
  const order = balas.map((_, i) => i).sort((a, b) => balas[b].ratio - balas[a].ratio);
  const houses = [...analysis.strength.bhavas].sort((a, b) => b.total - a.total);
  const names = grahas.slice(0, balas.length).map((g) => g.name);
  // With what each house stands for, when the server says it; one to a line then.
  const matters = chart.reading?.matters;
  const housesText = (list: typeof houses) =>
    list.map((h) => (matters ? `${ne(h.house)} (${matters[h.house - 1]})` : ne(h.house))).join(matters ? "\n" : ", ");
  const fromLagna = Array.from({ length: 12 }, (_, h) => (lagna.rashi.id - 1 + h) % 12);
  return (
    <section className="flex flex-col gap-4">
      <div role="group" aria-label={t("tabStrength")} className="np-seg flex-wrap self-start">
        {views.map((id) => (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>
            {t(id)}
          </button>
        ))}
      </div>
      {view === "summary" && (
        <>
          <FactList
            items={[
              [t("strongest"), `${names[order[0]]} (${t("secondStrongest", { name: names[order[1]] })})`],
              [t("weakest"), names[order[order.length - 1]]],
              [t("strongHouses"), <span key="strong" className="whitespace-pre-line">{housesText(houses.slice(0, 2))}</span>],
              [t("weakHouses"), <span key="weak" className="whitespace-pre-line">{housesText(houses.slice(-2).reverse())}</span>],
            ]}
          />
          <ul className="flex flex-col gap-2">
            {order.map((i) => (
              <li key={i} className="grid grid-cols-[5rem_1fr_5rem] items-center gap-3 text-sm">
                <span>{names[i]}</span>
                {/* The line, two thirds along, is the required strength. */}
                <span aria-hidden className="relative h-3 bg-muted">
                  <span
                    className="absolute inset-y-0 left-0 bg-primary"
                    style={{ width: `${Math.min(100, (balas[i].ratio / 1.5) * 100)}%` }}
                  />
                  <span className="absolute inset-y-0 left-2/3 w-0.5 bg-foreground" />
                </span>
                <span className="text-right">{t(balas[i].ratio >= 1.2 ? "strong" : balas[i].ratio >= 1 ? "enough" : "weak")}</span>
              </li>
            ))}
          </ul>
          <p className="np-muted">{t("balaNote")}</p>
        </>
      )}
      {view === "grahaBala" && (
        <>
          <Grid
            label={t("grahaBala")}
            head={["", ...names]}
            rows={parts.map((part) => [t(part), ...balas.map((b) => rupas(b[part]))])}
          />
          <p className="np-muted">{t("rupas")}</p>
        </>
      )}
      {view === "bhavaBala" && (
        <Grid
          label={t("bhavaBala")}
          head={[t("house"), t("lord"), t("dig"), t("drik"), t("total")]}
          rows={analysis.strength.bhavas.map((h) => [ne(h.house), rupas(h.lord), rupas(h.dig), rupas(h.drik), rupas(h.total)])}
        />
      )}
      {view === "ashtakavarga" && (
        <Grid
          label={t("ashtakavarga")}
          head={[t("house"), ...names, t("total")]}
          rows={fromLagna.map((sign, h) => [
            ne(h + 1),
            ...analysis.ashtakavarga.grahas.map((row) => ne(row[sign])),
            ne(analysis.ashtakavarga.total[sign]),
          ])}
        />
      )}
      {view === "varga" && (
        <>
          <div role="group" aria-label={t("varga")} className="np-seg flex-wrap self-start">
            {analysis.vargas.map((v) => (
              <button key={v.division} type="button" aria-pressed={division === v.division} onClick={() => setDivision(v.division)}>
                {`D${v.division} ${v.title?.name ?? ""}`.trim()}
              </button>
            ))}
          </div>
          {analysis.vargas
            .filter((v) => v.division === division && v.title && v.read_for)
            .map((v) => (
              <div key={v.division}>
                <h3 className="np-h2">{`${v.title!.name} (D${v.division})`}</h3>
                <p className="np-muted">{t("vargaReadFor", { matter: v.read_for!.name })}</p>
              </div>
            ))}
          <FactList
            items={analysis.vargas
              .find((v) => v.division === division)!
              .signs.map((sign, i) => [i === 0 ? t("lagnaRow") : grahas[i - 1].name, sign.name] as [string, string])}
          />
        </>
      )}
    </section>
  );
}
