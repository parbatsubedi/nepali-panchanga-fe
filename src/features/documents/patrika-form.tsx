"use client";

import { Loading } from "@/components/loading";
import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CopyButton } from "@/components/copy-button";
import { PlaceFields, type PlaceState } from "@/components/place-fields";
import { Input } from "@/components/ui/input";
import type { Lagna } from "@/lib/api/types";
import { clock, localDigits } from "@/lib/format";
import { castPatrika, type PatrikaState } from "./cast-patrika";
import { GotraSelect } from "./gotra-select";
import { PatrikaSheet, patrikaText } from "./patrika-sheet";
import { PrintPage } from "./print-page";

/** Date and place go to the server; the names stay on this page. */
export function PatrikaForm({ initial, gotras }: { initial: PlaceState; gotras: string[] }) {
  const [where, setWhere] = useState(initial);
  const [state, action, pending] = useActionState(castPatrika, { date: "" } satisfies PatrikaState);
  const [kind, setKind] = useState<"vrata" | "vivah">("vrata");
  const [facing, setFacing] = useState<"east" | "north">("east");
  const [names, setNames] = useState<Record<string, string>>({});
  const [chosen, setChosen] = useState<number>();
  const [chosenBefore, setChosenBefore] = useState<number>();
  const t = useTranslations("patrika");
  const lang = useLocale();

  const day = state.day;
  // The first lagna from eight in the morning, unless another was chosen.
  const morning = (spans: Lagna["lagnas"] = []) => Math.max(0, spans.findIndex((span) => clock(span.start) >= "08:00"));
  const first = morning(day?.lagnas);
  const span = day?.lagnas[chosen ?? first] ?? day?.lagnas[0];
  const rites = day?.previous?.lagnas;
  const before = rites?.[chosenBefore ?? morning(rites)];
  const fields = ["name", "father", ...(kind === "vivah" ? ["bride", "brideFather"] : [])] as const;
  const select = "block h-11 w-full rounded-md border bg-background px-2";

  const lagnaList = (label: string, spans: Lagna["lagnas"], value: number, choose: (i: number) => void) => (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <select className={select} value={value} onChange={(event) => choose(Number(event.target.value))}>
        {spans.map((l, i) => (
          <option key={l.start} value={i}>
            {`${localDigits(clock(l.start), lang)} · ${l.lagna.name} · ${l.navamsa.name}`}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="flex flex-col gap-6">
      <div role="group" aria-label={t("title")} className="np-seg self-start">
        {(["vrata", "vivah"] as const).map((id) => (
          <button key={id} type="button" aria-pressed={kind === id} onClick={() => setKind(id)}>
            {t(id)}
          </button>
        ))}
      </div>
      <form
        action={(form) => {
          setChosen(undefined);
          setChosenBefore(undefined);
          action(form);
        }}
        onReset={(event) => event.preventDefault()}
        className="flex flex-col items-start gap-4"
      >
        <label className="flex w-full flex-col gap-1.5 text-sm font-medium">
          {t("date")}
          <Input name="date" required pattern="\d{4}-\d{2}-\d{2}" placeholder="2083-09-17" className="h-11" />
        </label>
        <PlaceFields initial={where} name="place" onState={setWhere} />
        <button disabled={pending} className="np-btn np-btn--primary np-btn--md">
          {t("find")}
        </button>
      </form>
      {state.error && (
        <p role="alert" className="np-note np-note--error">
          {t(state.error)}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((key) => (
          <label key={key} className="flex flex-col gap-1.5 text-sm font-medium">
            {t(key as "name")}
            <Input
              value={names[key] ?? ""}
              maxLength={60}
              className="h-11"
              onChange={(event) => setNames({ ...names, [key]: event.target.value })}
            />
          </label>
        ))}
        <GotraSelect gotras={gotras} value={names.gotra ?? ""} onChange={(gotra) => setNames({ ...names, gotra })} />
      </div>
      {pending && <Loading />}
      {!pending && day && span && (
        <>
          {lagnaList(t("lagna"), day.lagnas, chosen ?? first, setChosen)}
          {rites && lagnaList(t("purvangaLagna"), rites, chosenBefore ?? morning(rites), setChosenBefore)}
          <p className="np-muted">{t("note")}</p>
          <div role="group" aria-label={t("facing")} className="np-seg self-start">
            {(["east", "north"] as const).map((id) => (
              <button key={id} type="button" aria-pressed={facing === id} onClick={() => setFacing(id)}>
                {day.patrika[id]}
              </button>
            ))}
          </div>
          <CopyButton text={patrikaText({ day, span, before, kind, facing, names, place: state.place ?? "" })} className="np-btn np-btn--md self-start" />
          <PrintPage inline label={t("print")}>
            <PatrikaSheet day={day} span={span} before={before} kind={kind} facing={facing} names={names} place={state.place ?? ""} />
          </PrintPage>
        </>
      )}
    </div>
  );
}
