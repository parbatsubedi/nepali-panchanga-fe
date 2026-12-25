"use client";

import { useActionState } from "react";
import { castKundali, type KundaliState } from "@/lib/cast-kundali";
import { cities, findCity, type CityId } from "@/lib/cities";
import { KundaliResult } from "./kundali-result";

const field = "h-9 w-full rounded-md border bg-background px-2 text-sm";

export function KundaliForm({ city }: { city: CityId }) {
  const [state, action, pending] = useActionState(castKundali, {
    values: { calendar: "bs", date: "", time: "", city },
  } satisfies KundaliState);
  const v = state.values;

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      {/* Keyed so that a submitted form keeps what was typed. */}
      <form key={JSON.stringify(v)} action={action} className="space-y-4 lg:col-span-4">
        <label className="block space-y-1 text-sm">
          <span>पात्रो</span>
          <select name="calendar" defaultValue={v.calendar} className={field}>
            <option value="bs">वि.सं.</option>
            <option value="ad">ई.सं. (AD)</option>
          </select>
        </label>
        <label className="block space-y-1 text-sm">
          <span>जन्म मिति (YYYY-MM-DD)</span>
          <input name="date" required pattern="\d{4}-\d{2}-\d{2}" placeholder="2056-12-25" defaultValue={v.date} className={field} />
        </label>
        <label className="block space-y-1 text-sm">
          <span>जन्म समय</span>
          <input name="time" type="time" required defaultValue={v.time} className={field} />
        </label>
        <label className="block space-y-1 text-sm">
          <span>जन्म स्थान</span>
          <select name="city" defaultValue={v.city} className={field}>
            {cities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <button
          disabled={pending}
          className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98] disabled:opacity-60"
        >
          {pending ? "गणना हुँदैछ…" : "कुण्डली बनाउनुहोस्"}
        </button>
        <p className="text-xs text-muted-foreground">जन्म विवरण गणनाका लागि मात्र प्रयोग हुन्छ, सुरक्षित गरिँदैन।</p>
      </form>
      <div className="lg:col-span-8" aria-live="polite">
        {state.error && (
          <p role="alert" className="border-l-2 border-primary py-1 pl-3 text-sm">
            {state.error}
          </p>
        )}
        {state.chart && <KundaliResult chart={state.chart} place={findCity(v.city).name} />}
      </div>
    </div>
  );
}
