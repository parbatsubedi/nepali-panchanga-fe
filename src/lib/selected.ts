import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { getPlacePath } from "./api/client";
import { choiceQuery, findMethod, methodCookie } from "./choices";
import { kathmandu, placeCookie, placeId, toPlace } from "./places";

/** The reader's place and method. Reads the request, so call it inside Suspense. */
export async function selected() {
  const jar = await cookies();
  const id = placeId(jar.get(placeCookie)?.value);
  const path = await getPlacePath(await getLocale(), id);
  const found = path.at(-1);
  const place = found ? toPlace(found) : kathmandu;
  const method = findMethod(jar.get(methodCookie)?.value);
  return { place, path, method, query: choiceQuery(place, method.id) };
}
