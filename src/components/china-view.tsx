"use client";

import { useRef, useSyncExternalStore } from "react";
import type { ChinaProps } from "./china-parts";
import { ChinaSheet } from "./china-sheet";

/** Where the form leaves the china for the new tab, which gets a copy of this tab's session storage. */
export const CHINA_KEY = "china";

const WIDTH_MM = 150;

const never = () => () => {};

/** The china on its own page, ready to print. */
export function ChinaView() {
  const sheet = useRef<HTMLDivElement>(null);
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
        चिना भेटिएन। पहिले <a href="/kundali" className="underline">कुण्डली</a> बनाउनुहोस्।
      </p>
    );
  }
  const china = JSON.parse(stored) as ChinaProps;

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
    <div className="china-page">
      <button
        type="button"
        onClick={print}
        className="china-print h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98]"
      >
        प्रिन्ट गर्नुहोस्
      </button>
      <div ref={sheet} className="china">
        <ChinaSheet {...china} />
      </div>
    </div>
  );
}
