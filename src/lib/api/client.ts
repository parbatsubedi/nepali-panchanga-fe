import { cacheLife } from "next/cache";
import type { Beliefs, Calculation, Conversion, Day, Month, OfficialDay, Year, Gotra, Sait } from "./types";
import type { Location } from "../places";

const base = () => process.env.API_URL ?? "http://127.0.0.1:8081";

/**
 * Returns null when the API rejects the input (400), so pages can show a
 * not-found state. Other failures throw, which also keeps them out of the cache.
 */
/** The API answers in the language of Accept-Language; it is also part of each cache key. */
async function request<T>(path: string, lang: string, query: Record<string, string>) {
  const url = new URL(`/api${path}`, base());
  url.search = new URLSearchParams(query).toString();
  const res = await fetch(url, { headers: { "Accept-Language": lang }, signal: AbortSignal.timeout(15_000) });
  if (res.status === 400) return null;
  if (!res.ok) throw new Error(`API ${path} returned ${res.status}`);
  return (await res.json()) as { data: T; meta: unknown };
}

const get = async <T>(path: string, lang: string, query: Record<string, string> = {}) =>
  (await request<T>(path, lang, query))?.data ?? null;

/** Depends on the moment of the request, so it is never cached. */
export const getToday = (lang: string, query: Record<string, string> = {}) => get<Day>("/patro/day", lang, query);

export async function getDay(lang: string, bs: string, query: Record<string, string> = {}) {
  "use cache";
  cacheLife("days");
  const body = await request<Day>("/patro/day", lang, { bs, ...query });
  return body && { ...body.data, calculation: body.meta as Calculation };
}

export async function getMonth(lang: string, year: string, month: string, query: Record<string, string> = {}) {
  "use cache";
  cacheLife("days");
  return get<Month>("/patro/month", lang, { year, month, ...query });
}

export async function getYear(lang: string, year: string) {
  "use cache";
  cacheLife("days");
  return get<Year>("/patro/year", lang, { year });
}

export async function getSait(lang: string, year: string) {
  "use cache";
  cacheLife("hours");
  return get<Sait>("/sait", lang, year ? { year } : {});
}

export async function getBeliefs(lang: string, topic: "dreams" | "moles") {
  "use cache";
  cacheLife("days");
  return get<Beliefs>(`/beliefs/${topic}`, lang, {});
}

export async function getGotras(lang: string) {
  "use cache";
  cacheLife("days");
  return get<Gotra[]>("/gotras", lang, {});
}

/** The Nepali names, for a form's list; empty when the API does not answer. */
export const getGotraNames = async (lang: string) => ((await getGotras(lang)) ?? []).map((gotra) => gotra.name_ne);

export async function convert(lang: string, calendar: "ad" | "bs", date: string) {
  "use cache";
  cacheLife("days");
  return get<Conversion>("/calendar/convert", lang, { [calendar]: date });
}

/** Not cached: an approval should show at once. Missing values are not an error. */
export async function getOfficialDay(lang: string, bs: string) {
  const res = await fetch(new URL(`/api/official/days/${encodeURIComponent(bs)}`, base()), {
    headers: { "Accept-Language": lang },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);
  return res?.ok ? ((await res.json()) as { data: OfficialDay }).data : null;
}

/**
 * The places of Nepal. They need the API's database, so when they cannot be read
 * the pages still work, for Kathmandu. Failures are not cached.
 */
async function readPlaces(lang: string, path: string, query: Record<string, string> = {}) {
  "use cache";
  cacheLife("days");
  const body = await request<Location[]>(path, lang, query);
  if (!body) throw new Error("no such place");
  return body.data;
}

/** The places under `parent`, or the provinces. */
export const getPlaces = (lang: string, parent?: number) =>
  readPlaces(lang, "/locations", parent ? { parent: String(parent) } : {}).catch((): Location[] => []);

/** A place and those above it, province first; empty if unknown. */
export const getPlacePath = (lang: string, id: number) => readPlaces(lang, `/locations/${id}`).catch((): Location[] => []);
