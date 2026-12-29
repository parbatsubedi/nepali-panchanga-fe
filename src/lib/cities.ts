/** Places a reader can pick. Coordinates are approximate, to about a kilometre. All are in Nepal. Names are in the `cities` messages. */
export const cities = [
  { id: "kathmandu", lat: "27.7172", lon: "85.3240" },
  { id: "pokhara", lat: "28.21", lon: "83.99" },
  { id: "biratnagar", lat: "26.45", lon: "87.27" },
  { id: "birgunj", lat: "27.01", lon: "84.88" },
  { id: "bharatpur", lat: "27.68", lon: "84.44" },
  { id: "butwal", lat: "27.70", lon: "83.45" },
  { id: "dharan", lat: "26.81", lon: "87.28" },
  { id: "ilam", lat: "26.91", lon: "87.93" },
  { id: "janakpur", lat: "26.73", lon: "85.92" },
  { id: "hetauda", lat: "27.43", lon: "85.03" },
  { id: "nepalgunj", lat: "28.05", lon: "81.62" },
  { id: "surkhet", lat: "28.60", lon: "81.63" },
  { id: "dhangadhi", lat: "28.69", lon: "80.60" },
  { id: "mahendranagar", lat: "28.96", lon: "80.18" },
] as const;

export type CityId = (typeof cities)[number]["id"];

export const cityCookie = "city";

/** Kathmandu for anything unknown. */
export const findCity = (id: string | undefined) => cities.find((c) => c.id === id) ?? cities[0];

/** API query for a city. Kathmandu is the API's default, so it needs none. */
export function cityQuery(id: CityId): Record<string, string> {
  const city = findCity(id);
  return city.id === "kathmandu" ? {} : { lat: city.lat, lon: city.lon, tz: "Asia/Kathmandu" };
}
