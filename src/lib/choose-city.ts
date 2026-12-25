"use server";

import { cookies } from "next/headers";
import { cityCookie, findCity } from "./cities";

export async function chooseCity(id: string) {
  (await cookies()).set(cityCookie, findCity(id).id, { maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
