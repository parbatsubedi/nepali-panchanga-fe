"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { castKundali, type KundaliState } from "@/lib/cast-kundali";
import { cities, findCity, type CityId } from "@/lib/cities";
import { KundaliResult } from "./kundali-result";

const field = "h-9 w-full rounded-md border bg-background px-2 text-sm";

export function KundaliForm({ city }: { city: CityId }) {
  const [state, action, pending] = useActionState(castKundali, {
    values: { calendar: "bs", date: "", time: "", city },
  } satisfies KundaliState);
  const v = state.values;
  const lang = useLocale();
  const t = useTranslations("kundali");
  const place = useTranslations("cities");

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Keyed so that a submitted form keeps what was typed. */}
      <form key={JSON.stringify(v)} action={action} className="space-y-4 lg:col-span-4">
        <input type="hidden" name="lang" value={lang} />
        <label className="block space-y-1 text-sm">
          <span>{t("calendar")}</span>
          <select name="calendar" defaultValue={v.calendar} className={field}>
            <option value="bs">{t("bs")}</option>
            <option value="ad">{t("ad")}</option>
          </select>
        </label>
        <label className="block space-y-1 text-sm">
          <span>{t("date")}</span>
          <input name="date" required pattern="\d{4}-\d{2}-\d{2}" placeholder="2056-12-25" defaultValue={v.date} className={field} />
        </label>
        <label className="block space-y-1 text-sm">
          <span>{t("time")}</span>
          <input name="time" type="time" required defaultValue={v.time} className={field} />
        </label>
        <label className="block space-y-1 text-sm">
          <span>{t("place")}</span>
          <select name="city" defaultValue={v.city} className={field}>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {place(c.id)}
              </option>
            ))}
          </select>
        </label>
        <button
          disabled={pending}
          className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98] disabled:opacity-60"
        >
          {pending ? t("working") : t("submit")}
        </button>
        <p className="text-xs text-muted-foreground">{t("privacy")}</p>
      </form>
      <div className="lg:col-span-8" aria-live="polite">
        {state.error && (
          <p role="alert" className="border-l-2 border-primary py-1 pl-3 text-sm">
            {t(state.error)}
          </p>
        )}
        {!state.chart && !state.error && (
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
        {state.chart && <KundaliResult chart={state.chart} city={findCity(v.city)} />}
      </div>
    </div>
  );
}
