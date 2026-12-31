/** The values read from each day, in the order the panchanga prints them. Labels are in `officialFields` messages. */
export const officialFields = [
  "gate", "tithi", "tithi_ghadi", "tithi_end", "nakshatra_ghadi", "nakshatra_end", "yoga_ghadi", "yoga_end",
  "karana_ghadi", "karana_end", "dinaman", "sunrise", "sunset",
] as const;

/** How the reader writes अहोरात्र. */
export const shown = (value: string, wholeDay: string) =>
  value.replaceAll("A", wholeDay).replaceAll(";", " / ").replace(/:(\d)(?!\d)/g, ":0$1");
