import { cityQuery, findCity, type CityId } from "./cities";

/** The calculation methods the API offers. The first is its default. */
export const methods = [
  { id: "surya", name: "परम्परागत" },
  { id: "drik", name: "दृक् (आधुनिक)" },
] as const;

export type MethodId = (typeof methods)[number]["id"];

export const methodCookie = "method";

export const findMethod = (id: string | undefined) => methods.find((m) => m.id === id) ?? methods[0];

/** API query for what the reader chose. Defaults are left out. */
export function choiceQuery(city: CityId, method: MethodId): Record<string, string> {
  return { ...cityQuery(findCity(city).id), ...(method === "drik" && { method }) };
}
