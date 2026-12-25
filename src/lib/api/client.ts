import { cacheLife } from "next/cache";
import { cityQuery, type CityId } from "@/lib/cities";
import type { Calculation, Conversion, Day, Month, Year } from "./types";

const base = () => process.env.API_URL ?? "http://127.0.0.1:8081";

/**
 * Returns null when the API rejects the input (400), so pages can show a
 * not-found state. Other failures throw, which also keeps them out of the cache.
 */
async function request<T>(path: string, query: Record<string, string>) {
  const url = new URL(`/api${path}`, base());
  url.search = new URLSearchParams(query).toString();
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (res.status === 400) return null;
  if (!res.ok) throw new Error(`API ${path} returned ${res.status}`);
  return (await res.json()) as { data: T; meta: unknown };
}

const get = async <T>(path: string, query: Record<string, string> = {}) =>
  (await request<T>(path, query))?.data ?? null;

/** Depends on the moment of the request, so it is never cached. */
export const getToday = (city: CityId = "kathmandu") => get<Day>("/patro/day", cityQuery(city));

export async function getDay(bs: string, city: CityId = "kathmandu") {
  "use cache";
  cacheLife("days");
  const body = await request<Day>("/patro/day", { bs, ...cityQuery(city) });
  return body && { ...body.data, calculation: body.meta as Calculation };
}

export async function getMonth(year: string, month: string, city: CityId = "kathmandu") {
  "use cache";
  cacheLife("days");
  return get<Month>("/patro/month", { year, month, ...cityQuery(city) });
}

export async function getYear(year: string) {
  "use cache";
  cacheLife("days");
  return get<Year>("/patro/year", { year });
}

export async function convert(calendar: "ad" | "bs", date: string) {
  "use cache";
  cacheLife("days");
  return get<Conversion>("/calendar/convert", { [calendar]: date });
}
