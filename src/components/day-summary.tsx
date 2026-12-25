import Link from "next/link";
import type { Day } from "@/lib/api/types";
import { clock, clockOn, toNepaliDigits } from "@/lib/format";
import { CopyButton } from "./copy-button";

export function DaySummary({ day, label }: { day: Day; label: string }) {
  const { elements, sunrise, sunset, vara, date } = day.panchanga;
  const names = day.festivals.map((f) => f.name_ne);
  const tithi = elements.tithi[0];
  const rows = [
    ["तिथि", `${tithi.paksha?.name_ne} ${tithi.name_ne}`, `${clockOn(tithi.end, date)} सम्म`],
    ["नक्षत्र", elements.nakshatra[0].name_ne, `${clockOn(elements.nakshatra[0].end, date)} सम्म`],
    ["सूर्योदय", clock(sunrise), ""],
    ["सूर्यास्त", clock(sunset), ""],
  ];
  const bsText = `${toNepaliDigits(day.bs.day)} ${day.bs.month_name_ne} ${toNepaliDigits(day.bs.year)}`;
  return (
    <section className="space-y-5" aria-label={label}>
      <div>
        <p className="text-sm text-muted-foreground">
          {label} · {vara.name_ne}
        </p>
        <p className="font-heading text-3xl tracking-[-0.025em]">{bsText}</p>
        <p className="font-mono text-xs text-muted-foreground tabular-nums">{day.ad}</p>
      </div>
      {names.length > 0 && <p className="text-primary">{names.join(" · ")}</p>}
      <dl className="divide-y border-y">
        {rows.map(([term, value, note]) => (
          <div key={term} className="grid grid-cols-[6rem_1fr] gap-2 py-2.5 text-sm">
            <dt className="text-muted-foreground">{term}</dt>
            <dd>
              {value}
              {note && <span className="block font-mono text-xs text-muted-foreground tabular-nums">{note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-2">
        <Link
          href={`/day/${day.bs.date}`}
          className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98]"
        >
          पूरा पञ्चाङ्ग
        </Link>
        <CopyButton text={`${bsText}, ${vara.name_ne} (${day.ad})`} />
      </div>
    </section>
  );
}
