"use client";

import { useRef, useSyncExternalStore } from "react";
import { NextIntlClientProvider, useTranslations } from "next-intl";
import Link from "next/link";
import nepali from "../../../messages/ne.json";
import type { ChinaProps } from "./china-parts";
import { ChinaSheet } from "./china-sheet";

/** Where the form leaves the china for the new tab, which gets a copy of this tab's session storage. */
export const CHINA_KEY = "china";

const WIDTH_MM = 150;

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

/** The china on its own page, ready to print. */
function Sheet() {
  const sheet = useRef<HTMLDivElement>(null);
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

  const print = async () => {
    await document.fonts.ready;
    // One page exactly as long as the china.
    const height = Math.ceil(((sheet.current?.scrollHeight ?? 1000) * 25.4) / 96) + 2;
    const page = document.createElement("style");
    page.textContent = `@page { size: ${WIDTH_MM}mm ${height}mm; margin: 0 }`;
    document.head.append(page);
    addEventListener("afterprint", () => page.remove(), { once: true });
    window.print();
  };

  return (
    <div className="china-page" lang="ne">
      <button
        type="button"
        onClick={print}
        className="china-print h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98]"
      >
        {t("print")}
      </button>
      <div ref={sheet} className="china">
        <ChinaSheet {...china} />
      </div>
    </div>
  );
}
