"use client";

import { useSyncExternalStore } from "react";
import { NextIntlClientProvider, useTranslations } from "next-intl";
import Link from "next/link";
import nepali from "../../../messages/ne.json";
import type { ChinaProps } from "./china-parts";
import { ChinaSheet } from "./china-sheet";
import { PrintPage } from "./print-page";
import { TippanSheet } from "./tippan-sheet";

/** Where the form leaves the china for the new tab, which gets a copy of this tab's session storage. */
export const CHINA_KEY = "china";

const never = () => () => {};

/** The chart was cast in the reader's language; the china takes the Nepali spelling of every name. */
function inNepali<T>(value: T): T {
  return JSON.parse(JSON.stringify(value), (_, node: unknown) => {
    if (node && typeof node === "object" && !Array.isArray(node)) {
      const fields = node as Record<string, unknown>;
      for (const [key, text] of Object.entries(fields)) {
        const plain = key.slice(0, -3);
        if (key.endsWith("_ne") && text && plain in fields) fields[plain] = text;
      }
    }
    return node;
  }) as T;
}

/** A china is written in Nepali whatever language the site is read in. */
export function ChinaView() {
  return (
    <NextIntlClientProvider locale="ne" messages={nepali} timeZone="Asia/Kathmandu">
      <Sheet />
    </NextIntlClientProvider>
  );
}

/** The china or tippan on its own page, ready to print. */
function Sheet() {
  const t = useTranslations("china");
  // undefined while rendering on the server, null when nothing was made.
  const stored = useSyncExternalStore(
    never,
    () => sessionStorage.getItem(CHINA_KEY),
    () => undefined,
  );
  if (stored === undefined) return null;
  if (stored === null) {
    return (
      <p>
        <Link href="/ne/kundali" className="underline">
          {t("missing")}
        </Link>
      </p>
    );
  }
  const china = inNepali(JSON.parse(stored) as ChinaProps);
  return <PrintPage label={t("print")}>{china.doc === "tippan" ? <TippanSheet {...china} /> : <ChinaSheet {...china} />}</PrintPage>;
}
