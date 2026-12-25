"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { Kundali } from "@/lib/api/types";
import { ChinaNaya } from "./china-naya";
import type { City, People } from "./china-parts";

const people = [
  ["name", "जातकको नाम"],
  ["father", "बुबाको नाम"],
  ["mother", "आमाको नाम"],
  ["gotra", "गोत्र"],
  ["grandfather", "हजुरबुबाको नाम"],
  ["address", "जन्मस्थान (प्रदेश, जिल्ला, टोल)"],
  ["jyotishi", "ज्योतिषीको नाम"],
  ["contact", "ज्योतिषीको ठेगाना र फोन"],
] as const;

const WIDTH_MM = 150;

/** The name fields and the print button. The names stay in the browser. */
export function ChinaPrint({ chart, city }: { chart: Kundali; city: City }) {
  const [names, setNames] = useState<People>({ name: "", father: "", mother: "", gotra: "", grandfather: "", address: "", jyotishi: "", contact: "", child: "पुत्र" });
  // The sheet lives in <body>, which only exists in the browser.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const sheet = useRef<HTMLDivElement>(null);

  const print = async () => {
    await document.fonts.ready;
    await Promise.all([...(sheet.current?.querySelectorAll("img") ?? [])].map((i) => i.decode().catch(() => {})));
    // One page exactly as long as the china.
    const height = Math.ceil(((sheet.current?.scrollHeight ?? 1000) * 25.4) / 96) + 2;
    const page = document.createElement("style");
    page.textContent = `@page { size: ${WIDTH_MM}mm ${height}mm; margin: 0 }`;
    document.head.append(page);
    addEventListener("afterprint", () => page.remove(), { once: true });
    window.print();
  };

  return (
    <section aria-label="चिना" className="space-y-3 border-y py-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {people.map(([key, label]) => (
          <label key={key} className="space-y-1 text-sm">
            <span>{label}</span>
            <input
              value={names[key]}
              maxLength={60}
              onChange={(e) => setNames({ ...names, [key]: e.target.value })}
              className="block h-9 w-full rounded-md border bg-background px-2"
            />
          </label>
        ))}
        <label className="space-y-1 text-sm">
          <span>जातक</span>
          <select
            value={names.child}
            onChange={(e) => setNames({ ...names, child: e.target.value as People["child"] })}
            className="block h-9 w-full rounded-md border bg-background px-2"
          >
            <option>पुत्र</option>
            <option>पुत्री</option>
          </select>
        </label>
      </div>
      <button
        type="button"
        onClick={print}
        className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98]"
      >
        चिना प्रिन्ट गर्नुहोस्
      </button>
      {mounted &&
        createPortal(
          <div ref={sheet} className="china" aria-hidden>
            <ChinaNaya chart={chart} city={city} names={names} />
          </div>,
          document.body,
        )}
    </section>
  );
}

