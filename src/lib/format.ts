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

/** Published events where they exist, otherwise the calculated festivals. */
export function observances(day: {
  events: { name_ne: string }[];
  festivals: { name_ne: string }[];
}) {
  const published = day.events.length > 0;
  return { published, names: (published ? day.events : day.festivals).map((e) => e.name_ne) };
}
