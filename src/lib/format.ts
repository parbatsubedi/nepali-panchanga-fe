/** Presentation only. All date and astronomy calculation happens in the API. */
const digits = "०१२३४५६७८९";

export const toNepaliDigits = (value: number | string) =>
  String(value).replace(/\d/g, (d) => digits[Number(d)]);

/** Clock time of an API timestamp, already in the location's zone. */
export const clock = (iso: string) => iso.slice(11, 16);

/** Clock time, marked when it falls on another date than `date`. */
export function clockOn(iso: string, date: string) {
  const day = iso.slice(0, 10);
  if (day === date) return clock(iso);
  return `${clock(iso)} ${day > date ? "(भोलिपल्ट)" : "(अघिल्लो दिन)"}`;
}

export function adjacentMonth(year: number, month: number, step: 1 | -1) {
  const index = month - 1 + step;
  return {
    year: year + Math.floor(index / 12),
    month: ((index + 12) % 12) + 1,
  };
}

export const weekdaysNe = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];

/**
 * Where a span sits inside a window, in percent, for drawing. Null when none of
 * it is inside.
 */
export function placement(start: string, end: string, from: string, to: string) {
  const origin = Date.parse(from);
  const length = Date.parse(to) - origin;
  const at = (iso: string) => Math.min(100, Math.max(0, ((Date.parse(iso) - origin) / length) * 100));
  const left = at(start);
  const width = at(end) - left;
  return width > 0 ? { left, width } : null;
}

/** Degrees and whole arcminutes, never rounding up into the next sign. */
export function degreesMinutes(degrees: number) {
  const minutes = Math.floor(degrees * 60);
  return `${Math.floor(minutes / 60)}° ${String(minutes % 60).padStart(2, "0")}′`;
}

/** Short graha names as written inside a chart, by graha id. */
const grahaMarks = ["सू", "चं", "मं", "बु", "गु", "शु", "श", "रा", "के"];

/** The marks in each of the twelve houses, first house first. */
export function byHouse(placed: { id: number; house: number }[]) {
  return Array.from({ length: 12 }, (_, i) => placed.filter((g) => g.house === i + 1).map((g) => grahaMarks[g.id - 1]));
}
