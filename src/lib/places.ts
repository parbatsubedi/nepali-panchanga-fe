/** A place in Nepal as the pages use it. The list lives in the API's database (`/api/locations`). */
export interface Place {
  id: number;
  name: string;
  name_ne: string;
  lat: string;
  lon: string;
}

/** A row of `/api/locations`. */
export interface Location {
  id: number;
  parent_id: number | null;
  kind: string;
  name: string;
  name_ne: string;
  latitude: number;
  longitude: number;
}

export const placeCookie = "place";

/** Kathmandu Metropolitan City: the API's own default, and what is used when the list cannot be read. */
export const kathmandu: Place = { id: 30608, name: "Kathmandu", name_ne: "काठमाडौँ", lat: "27.7172", lon: "85.3240" };

export const toPlace = ({ id, name, name_ne, latitude, longitude }: Location): Place =>
  ({ id, name, name_ne, lat: String(latitude), lon: String(longitude) });

/** The id in a cookie or a form, or Kathmandu's for anything else. */
export const placeId = (value: string | undefined) => (/^\d{1,6}$/.test(value ?? "") ? Number(value) : kathmandu.id);

/** API query for a place. The default needs none. */
export function placeQuery(place: Place): Record<string, string> {
  return place.id === kathmandu.id ? {} : { lat: place.lat, lon: place.lon, tz: "Asia/Kathmandu" };
}
