import { cookies } from "next/headers";
import { cityCookie, findCity } from "./cities";

/** The reader's city. Reads the request, so call it inside Suspense. */
export const selectedCity = async () => findCity((await cookies()).get(cityCookie)?.value);
