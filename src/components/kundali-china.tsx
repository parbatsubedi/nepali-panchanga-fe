"use client";

import { useState } from "react";
import type { Kundali } from "@/lib/api/types";
import type { City, People } from "./china-parts";
import { CHINA_KEY } from "./china-view";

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

/** The name fields and the button that opens the china in a new tab. */
export function ChinaPrint({ chart, city }: { chart: Kundali; city: City }) {
  const [names, setNames] = useState<People>({ name: "", father: "", mother: "", gotra: "", grandfather: "", address: "", jyotishi: "", contact: "", child: "पुत्र" });
  // The names go to the new tab through session storage, never to the server.
  const open = () => {
    sessionStorage.setItem(CHINA_KEY, JSON.stringify({ chart, city, names }));
    window.open("/kundali/china", "_blank");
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
        onClick={open}
        className="h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98]"
      >
        चिना नयाँ ट्याबमा खोल्नुहोस्
      </button>
    </section>
  );
}

