"use server";

import type { Kundali } from "@/lib/api/types";
import { findMethod } from "@/lib/choices";
import { getPlacePath } from "@/lib/api/client";
import { kathmandu, placeId, toPlace, type Place } from "@/lib/places";

export interface KundaliState {
  values: { calendar: string; date: string; time: string; name: string; father: string; village: string; method: string };
  /** Where the chart was cast for. */
  place?: Place;
  /** Village or tole, local level, district and province in Nepali, for the printed pages. */
  address?: string;
  chart?: Kundali;
  error?: "invalid" | "unavailable";
}

/**
 * A server action, so that birth details travel in a request body and never in
 * an address. The API keeps what was typed, not the chart.
 */
export async function castKundali(_: KundaliState, form: FormData): Promise<KundaliState> {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const values = {
    calendar: text("calendar"),
    date: text("date"),
    time: text("time"),
    name: text("name"),
    father: text("father"),
    village: text("village"),
    method: findMethod(text("method")).id,
  };
  const path = await getPlacePath(text("lang") === "en" ? "en" : "ne", placeId(text("place")));
  const found = path.at(-1);
  const place = found ? toPlace(found) : kathmandu;
  try {
    const res = await fetch(`${process.env.API_URL ?? "http://127.0.0.1:8081"}/api/kundali${values.method === "drik" ? "?method=drik" : ""}`, {
      method: "POST",
      cache: "no-store",
      headers: { "content-type": "application/json", "Accept-Language": text("lang") || "ne" },
      body: JSON.stringify({
        [values.calendar === "ad" ? "ad" : "bs"]: values.date,
        time: values.time,
        lat: Number(place.lat),
        lon: Number(place.lon),
        tz: "Asia/Kathmandu",
        full_name: values.name,
        father_name: values.father,
        // Village or tole, then the local level, district and province.
        birth_place: [values.village, ...path.map((part) => part.name).reverse()].filter(Boolean).join(", "),
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 400) return { values, error: "invalid" };
    if (!res.ok) throw new Error(String(res.status));
    const address = [values.village, ...(path.length ? path.map((part) => part.name_ne).reverse() : [place.name_ne])]
      .filter(Boolean)
      .join(", ");
    return { values, place, address, chart: ((await res.json()) as { data: Kundali }).data };
  } catch {
    return { values, error: "unavailable" };
  }
}
