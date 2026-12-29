import { placeQuery, type Place } from "./places";

/** The calculation methods the API offers. The first is its default. */
export const methods = [
  { id: "surya" },
  { id: "drik" },
] as const;

export type MethodId = (typeof methods)[number]["id"];

export const methodCookie = "method";

export const findMethod = (id: string | undefined) => methods.find((m) => m.id === id) ?? methods[0];

/** API query for what the reader chose. Defaults are left out. */
export function choiceQuery(place: Place, method: MethodId): Record<string, string> {
  return { ...placeQuery(place), ...(method === "drik" && { method }) };
}
