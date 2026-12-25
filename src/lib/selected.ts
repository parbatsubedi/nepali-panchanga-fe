import { cookies } from "next/headers";
import { choiceQuery, findMethod, methodCookie } from "./choices";
import { cityCookie, findCity } from "./cities";

/** The reader's city and method. Reads the request, so call it inside Suspense. */
export async function selected() {
  const jar = await cookies();
  const city = findCity(jar.get(cityCookie)?.value);
  const method = findMethod(jar.get(methodCookie)?.value);
  return { city, method, query: choiceQuery(city.id, method.id) };
}
