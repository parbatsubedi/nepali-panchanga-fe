"use client";

import { Loading } from "@/components/loading";
import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { castKundali, type KundaliState } from "@/features/kundali/cast-kundali";
import { Field } from "@/components/connect/fields";
import { KundaliResult } from "./kundali-result";
import { methods, type MethodId } from "@/lib/choices";
import { PlaceFields, type PlaceState } from "@/components/place-fields";
import { ChinaNames, usePrintNames } from "@/features/documents/china-names";

export function KundaliForm({ initial, method, gotras }: { initial: PlaceState; method: MethodId; gotras: string[] }) {
  // Remembered here, because the form is rebuilt after each submit.
  const [where, setWhere] = useState(initial);
  const print = usePrintNames();
  const [state, action, pending] = useActionState(castKundali, {
    values: { calendar: "bs", date: "", time: "", name: "", father: "", village: "", method },
  } satisfies KundaliState);
  const v = state.values;
  const lang = useLocale();
  const t = useTranslations("kundali");
  const how = useTranslations("methods");

  return (
    <div className="np-split">
      {/* Keyed so that a submitted form keeps what was typed. */}
      <div className="np-split-lead">
        <h1 className="np-h1">{t("title")}</h1>
        <form
          key={JSON.stringify(v)}
          action={action}
          // What was typed and chosen stays after a submit.
          onReset={(e) => e.preventDefault()}
          className="flex flex-col items-start gap-[18px] pt-4">
          <input type="hidden" name="lang" value={lang} />
          <div className="w-full">
            <Field missing={t("enterName")} label={t("fullName")} name="name" required maxLength={120} autoComplete="name" defaultValue={v.name} />
          </div>
          <div className="w-full">
            <Field label={t("fatherName")} name="father" maxLength={120} defaultValue={v.father} />
          </div>
          <ChinaNames gotras={gotras} names={print.names} onChange={print.setNames} />
          <fieldset className="np-seg">
            <legend className="sr-only">{t("calendar")}</legend>
            {(["bs", "ad"] as const).map((id) => (
              <label key={id}>
                <input type="radio" name="calendar" value={id} defaultChecked={v.calendar === id} className="sr-only" />
                <span>{t(id)}</span>
              </label>
            ))}
          </fieldset>
          <div className="w-full">
            <Field missing={t("enterDate")}
              label={t("date")}
              name="date"
              required
              pattern="\d{4}-\d{2}-\d{2}"
              patternError={t("invalid")}
              error={state.error === "invalid" ? t("invalid") : undefined}
              placeholder="2056-12-25"
              defaultValue={v.date}
            />
          </div>
          <div className="w-full">
            <Field missing={t("enterTime")} label={t("time")} name="time" type="time" required defaultValue={v.time} />
          </div>
          <fieldset className="w-full space-y-3">
            <legend className="mb-2 font-medium">{t("place")}</legend>
            <PlaceFields initial={where} name="place" onState={setWhere} />
            <Field label={t("village")} name="village" maxLength={60} defaultValue={v.village} />
          </fieldset>
          <div className="np-select w-full">
            <label htmlFor="method">{t("method")}</label>
            <select id="method" name="method" defaultValue={v.method}>
              {methods.map(({ id }) => (
                <option key={id} value={id}>
                  {how(id)}
                </option>
              ))}
            </select>
          </div>
          <button disabled={pending} className="np-btn np-btn--primary np-btn--md">
            {pending ? t("working") : t("submit")}
          </button>
          <p className="np-muted">{t("privacy")}</p>
        </form>
      </div>
      <div className="np-split-main" aria-live="polite">
        {state.error && state.error !== "invalid" && (
          <p role="alert" className="np-note np-note--error">
            {t(state.error)}
          </p>
        )}
        {pending && <Loading />}
        {!pending && !state.chart && !state.error && (
          <figure className="hidden max-w-sm space-y-3 lg:block">
            <svg viewBox="0 0 300 300" aria-hidden className="w-full">
              <path
                d="M1 1H299V299H1Z M1 1L299 299 M299 1L1 299 M150 1L299 150L150 299L1 150Z"
                className="fill-none stroke-foreground/25"
              />
            </svg>
            <figcaption className="text-sm text-muted-foreground">{t("empty")}</figcaption>
          </figure>
        )}
        {!pending && state.chart && state.place && <KundaliResult
            chart={state.chart}
            city={state.place}
            names={{ ...print.names, name: v.name, father: v.father, address: print.names.address || state.address! }}
            onPrint={print.keep}
          />}
      </div>
    </div>
  );
}
