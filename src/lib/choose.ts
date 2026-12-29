"use server";

import { cookies } from "next/headers";
import { getPlaces } from "./api/client";
import { findMethod, methodCookie } from "./choices";
import { placeCookie, placeId } from "./places";

const year = { maxAge: 60 * 60 * 24 * 365, sameSite: "lax" } as const;

export async function choosePlace(id: number) {
  (await cookies()).set(placeCookie, String(placeId(String(id))), year);
}

export async function chooseMethod(id: string) {
  (await cookies()).set(methodCookie, findMethod(id).id, year);
}

/** For the place selects: what lies under a province or district. */
export async function listPlaces(lang: string, parent: number) {
  return getPlaces(lang === "en" ? "en" : "ne", Number(placeId(String(parent))));
}
