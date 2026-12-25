import type { Day } from "@/lib/api/types";
import { clock, clockOn, placement } from "@/lib/format";

/** The day's tithis from sunrise to the next sunrise. */
export function TithiTimeline({ panchanga }: { panchanga: Day["panchanga"] }) {
  const { date, sunrise, next_sunrise: next, elements, tithi_timeline: tithis } = panchanga;
  const dayTithi = elements.tithi[0];
  const ended = Date.parse(dayTithi.end) <= Date.parse(sunrise);

  return (
    <section aria-labelledby="tithi-timeline">
      <h2 id="tithi-timeline" className="font-heading mb-3 text-2xl tracking-[-0.025em]">
        तिथि क्रम
      </h2>
      <div aria-hidden className="relative h-9 overflow-hidden rounded-md border">
        {tithis.map((t, i) => {
          const box = placement(t.start, t.end, sunrise, next);
          if (!box) return null;
          return (
            <div
              key={t.start}
              className={`absolute inset-y-0 truncate border-r border-background px-2 text-xs leading-9 ${i % 2 ? "bg-muted" : "bg-primary/15"}`}
              style={{ left: `${box.left}%`, width: `${box.width}%` }}
            >
              {t.name_ne}
            </div>
          );
        })}
      </div>
      <div aria-hidden className="mt-1 flex justify-between font-mono text-xs text-muted-foreground tabular-nums">
        <span>सूर्योदय {clock(sunrise)}</span>
        <span>अर्को सूर्योदय {clock(next)}</span>
      </div>
      <ol className="mt-3 divide-y border-y text-sm">
        {tithis.map((t) => (
          <li key={t.start} className="flex flex-wrap justify-between gap-x-4 py-2">
            <span>
              {t.paksha?.name_ne} {t.name_ne}
            </span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {clockOn(t.start, date)} – {clockOn(t.end, date)}
            </span>
          </li>
        ))}
      </ol>
      {ended && (
        <p className="mt-2 max-w-[65ch] text-sm text-muted-foreground">
          {dayTithi.name_ne} दिनको तिथि हो, तर आधुनिक गणनाअनुसार यो सूर्योदयअघि नै सकिन्छ।
        </p>
      )}
    </section>
  );
}
