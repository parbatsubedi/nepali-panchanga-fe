"use server";

import { cookies } from "next/headers";
import { findMethod, methodCookie } from "./choices";
import { cityCookie, findCity } from "./cities";

const year = { maxAge: 60 * 60 * 24 * 365, sameSite: "lax" } as const;

export async function chooseCity(id: string) {
  (await cookies()).set(cityCookie, findCity(id).id, year);
}

export async function chooseMethod(id: string) {
  (await cookies()).set(methodCookie, findMethod(id).id, year);
}
