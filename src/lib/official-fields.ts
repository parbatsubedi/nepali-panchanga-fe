/** The values read from each day, in the order the panchanga prints them. */
export const officialFields: [string, string][] = [
  ["gate", "गते"],
  ["tithi", "तिथि"],
  ["tithi_ghadi", "तिथि घ.प."],
  ["tithi_end", "तिथि बजे सम्म"],
  ["nakshatra_ghadi", "नक्षत्र घ.प."],
  ["nakshatra_end", "नक्षत्र बजे सम्म"],
  ["yoga_ghadi", "योग घ.प."],
  ["yoga_end", "योग बजे सम्म"],
  ["karana_ghadi", "करण घ.प."],
  ["karana_end", "करण बजे सम्म"],
  ["dinaman", "दिनमान"],
  ["sunrise", "सूर्योदय"],
  ["sunset", "सूर्यास्त"],
];

/** How the reader writes अहोरात्र. */
export const shown = (value: string) =>
  value.replaceAll("A", "अहोरात्र").replaceAll(";", " / ").replace(/:(\d)(?!\d)/g, ":0$1");
