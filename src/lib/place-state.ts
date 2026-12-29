import type { PlaceState } from "@/components/place-fields";
import { getPlaces } from "./api/client";
import type { Location } from "./places";

/** The selects as they should first appear for the place at the end of `path`. */
export async function placeState(lang: string, path: Location[]): Promise<PlaceState> {
  const [province, district, local] = path;
  const lists = await Promise.all([
    getPlaces(lang),
    province ? getPlaces(lang, province.id) : [],
    district ? getPlaces(lang, district.id) : [],
  ]);
  return { lists, chosen: [province?.id ?? 0, district?.id ?? 0, local?.id ?? 0] };
}
