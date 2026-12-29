"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { Kundali } from "@/lib/api/types";

const day = (iso: string) => iso.slice(0, 10);

/** Vimshottari periods. The bar shows how far into each one today is; the running one is red and open. */
export function DashaList({ periods }: { periods: Kundali["vimshottari"] }) {
  const [now] = useState(() => Date.now());
  const running = (p: { start: string; end: string }) => Date.parse(p.start) <= now && now < Date.parse(p.end);
  const passed = (p: { start: string; end: string }) =>
    Math.min(100, Math.max(0, ((now - Date.parse(p.start)) / (Date.parse(p.end) - Date.parse(p.start))) * 100));
  return (
    <div className="np-dasha">
      {periods.map((period) => (
        <details key={period.id} className={running(period) ? "is-now" : undefined} open={running(period)}>
          <summary>
            <b>{period.name}</b>
            <i aria-hidden>
              <i style={{ width: `${passed(period)}%` }} />
            </i>
            <span className="np-mono">
              {day(period.start)} – {day(period.end)}
            </span>
            <ChevronDown className="np-icon size-4" aria-hidden />
          </summary>
          <ul>
            {period.antardasha.map((sub) => (
              <li key={sub.start} className={running(sub) ? "is-now" : undefined}>
                <span>{sub.name}</span>
                <span className="np-mono">
                  {day(sub.start)} – {day(sub.end)}
                </span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
