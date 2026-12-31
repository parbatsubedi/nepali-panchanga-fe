"use server";

import type { Lagna } from "@/lib/api/types";
import { getPlacePath } from "@/lib/api/client";
import { kathmandu, placeId, toPlace } from "@/lib/places";

export interface PatrikaState {
  date: string;
  day?: Lagna;
  /** The chosen local level's Nepali name. */
  place?: string;
  error?: "invalid" | "unavailable";
}

/** The day's lagnas and sentences. No name is sent: the page fills those in. */
export async function castPatrika(_: PatrikaState, form: FormData): Promise<PatrikaState> {
  const date = String(form.get("date") ?? "").trim();
  const found = (await getPlacePath("ne", placeId(String(form.get("place") ?? "")))).at(-1);
  const place = found ? toPlace(found) : kathmandu;
  try {
    const url = new URL("/api/lagna", process.env.API_URL ?? "http://127.0.0.1:8081");
    url.search = new URLSearchParams({ bs: date, lat: place.lat, lon: place.lon, tz: "Asia/Kathmandu" }).toString();
    const res = await fetch(url, {
      cache: "no-store",
      headers: { "Accept-Language": "ne" },
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 400) return { date, error: "invalid" };
    if (!res.ok) throw new Error(String(res.status));
    const day = ((await res.json()) as { data: Lagna }).data;
    if (!day.patrika) throw new Error("this API writes no patrika");
    return { date, day, place: place.name_ne };
  } catch {
    return { date, error: "unavailable" };
  }
}
