"use server";

import type { Kundali } from "./api/types";
import { findCity } from "./cities";

export interface KundaliState {
  values: { calendar: string; date: string; time: string; city: string };
  chart?: Kundali;
  error?: string;
}

/**
 * A server action, so that birth details travel in a request body and never in
 * an address. Nothing is cached or stored.
 */
export async function castKundali(_: KundaliState, form: FormData): Promise<KundaliState> {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const city = findCity(text("city"));
  const values = { calendar: text("calendar"), date: text("date"), time: text("time"), city: city.id };
  try {
    const res = await fetch(`${process.env.API_URL ?? "http://127.0.0.1:8081"}/api/kundali`, {
      method: "POST",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        [values.calendar === "ad" ? "ad" : "bs"]: values.date,
        time: values.time,
        lat: Number(city.lat),
        lon: Number(city.lon),
        tz: "Asia/Kathmandu",
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 400) return { values, error: "मिति वा समय मिलेन। मिति YYYY-MM-DD ढाँचामा लेख्नुहोस्।" };
    if (!res.ok) throw new Error(String(res.status));
    return { values, chart: ((await res.json()) as { data: Kundali }).data };
  } catch {
    return { values, error: "अहिले गणना गर्न सकिएन। फेरि प्रयास गर्नुहोस्।" };
  }
}
