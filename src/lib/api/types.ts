/** Shapes of the Go API responses this app reads. The backend's docs/openapi.yaml is authoritative. */
export interface Name {
  id: number;
  name: string;
  name_ne: string;
}

export interface Element extends Name {
  paksha?: Name;
  number?: number;
  start: string;
  end: string;
}

export interface BsDate {
  year: number;
  month: number;
  day: number;
  date: string;
  month_name: string;
  month_name_ne: string;
}

export type CalendarStatus = "verified" | "consensus" | "disputed" | "provisional";

export interface Festival {
  id: string;
  name: string;
  name_ne: string;
}

export type ElementKey =
  | "tithi"
  | "nakshatra"
  | "nakshatra_pada"
  | "yoga"
  | "karana"
  | "moon_rashi"
  | "sun_rashi";

export interface Graha extends Name {
  sidereal_longitude: number;
  rashi: Name;
  degree_in_rashi: number;
  /** Degrees a day. */
  speed: number;
  nakshatra: Name;
  pada: number;
  retrograde: boolean;
}

export interface Window {
  start: string;
  end: string;
}

export type Choghadiya = Name & Window & { quality: "good" | "neutral" | "bad" };

export interface Day {
  bs: BsDate;
  ad: string;
  calendar_status: CalendarStatus;
  eras: { shaka_samvat: number; nepal_sambat: number };
  lunar_month: Name & { adhik: boolean; kshaya: boolean };
  panchanga: {
    date: string;
    vara: Name;
    sunrise: string;
    sunset: string;
    next_sunrise: string;
    timings: {
      rahu_kaal: Window;
      abhijit: Window & { avoided: boolean };
      choghadiya: { day: Choghadiya[]; night: Choghadiya[] };
    };
    /** Every modern tithi from sunrise to the next sunrise. */
    tithi_timeline: Element[];
    grahas_at_sunrise: Graha[];
    moonrise: string | null;
    moonset: string | null;
    elements: Record<ElementKey, Element[]>;
    /** Sidereal degrees of the method the elements come from. */
    longitudes_at_sunrise: { sun: number; moon: number };
    /** Modern astronomical degrees, whatever the method. */
    degrees_at_sunrise: {
      ayanamsa: number;
      sun_sidereal: number;
      moon_sidereal: number;
      moon_sun_elongation: number;
    };
  };
  festivals: Festival[];
}

/** How the values of a response were calculated. */
export interface Calculation {
  profile: string;
  engine_version: string;
  calendar_rule_version: string;
  festival_rules_version: string;
}

export interface Month {
  year: number;
  month: number;
  name: string;
  name_ne: string;
  calendar_status: CalendarStatus;
  length: number;
  start_ad: string;
  end_ad: string;
  first_weekday: number;
  days: Day[];
}

export interface Year {
  year: number;
  calendar_status: CalendarStatus;
  festivals: (Festival & { date: string; ad: string; vara?: Name; tithi?: Element })[];
  months?: { start_ad: string; end_ad: string }[];
}

export interface Conversion {
  ad: string;
  bs: BsDate;
  weekday: number;
}

export interface Placement {
  sidereal_longitude: number;
  rashi: Name;
  degree_in_rashi: number;
  nakshatra: Name;
  pada: number;
  house: number;
  navamsa_rashi: Name;
  navamsa_house: number;
}

export interface Period extends Name {
  start: string;
  end: string;
  /** Absent outside the calendar, or from a server that does not send them. */
  start_bs?: string;
  end_bs?: string;
  start_age?: number;
  end_age?: number;
  current?: boolean;
}

export interface GhadiPala {
  ghadi: number;
  pala: number;
}

export interface Kundali {
  /** What the Sun, Moon, panchanga and dashas follow; missing from an older server. */
  method?: "surya" | "drik";
  birth: string;
  lagna: Placement;
  grahas: (Name & Placement & { speed: number; combust: boolean; retrograde: boolean })[];
  vara: Name;
  panchanga: Record<ElementKey, Element[]>;
  vimshottari: (Period & { antardasha: Period[] })[];
  sunrise: string;
  sunset: string;
  ishta_kaal: GhadiPala;
  dinaman: GhadiPala;
  udaya: Record<"tithi" | "nakshatra" | "yoga", Element & { ends_after_sunrise: GhadiPala }> & {
    next_tithi: Name;
    next_tithi_paksha: Name | null;
    next_nakshatra: Name;
  };
  tribhagi: Period[];
  yogini: Period[];
  /** The same dashas with the elapsed part not deducted. */
  vimshottari_uncut?: (Period & { antardasha: Period[] })[];
  tribhagi_uncut?: Period[];
  yogini_uncut?: Period[];
  samvatsara: Name;
  /** For the tippan; absent from a server that does not send them. */
  ahargana?: number;
  ayanamsa?: number;
  paya?: Name;
  bhagyank?: number;
  vashya?: Name;
  nakshatra_bhukta: GhadiPala;
  nakshatra_bhabhoga: GhadiPala;
  lunar_month: Name & { adhik: boolean };
  bs: BsDate;
  eras: { shaka_samvat: number; nepal_sambat: number };
  analysis?: Analysis;
  reading?: Reading;
}

/** What follows from the placements. Surya to Shani come first, in the chart's order. */
export interface Analysis {
  grahas: { id: number; karaka: Name | null; avastha: Name; dignity: Name | null; owns: number[] }[];
  /** Each graha's house in the bhava chart. */
  bhava: number[];
  /** The lagna's sign, then the nine grahas'. */
  vargas: { division: number; title?: Name; read_for?: Name; signs: Name[] }[];
  /** Points by sign, Mesha first. */
  ashtakavarga: { grahas: number[][]; total: number[] };
  strength: {
    /** Shadbala in virupas, 60 to a rupa. */
    grahas: Record<"sthana" | "dig" | "kala" | "cheshta" | "naisargika" | "drik" | "total" | "required" | "ratio", number>[];
    bhavas: Record<"house" | "lord" | "dig" | "drik" | "total", number>[];
  };
}

/** The chart's reading, written by the API. */
/** Why a question got its answer: a sentence, then the chart facts by kind. */
export interface Why {
  summary: string;
  groups: { title: string; about: string; items: { effect: -1 | 0 | 1; points: string; text: string }[] }[];
}

export interface Answer {
  question: string;
  answer: string;
  details?: { title: string; text: string }[];
  why?: Why;
}

export interface Reading {
  note: string;
  shubha: Record<"numbers" | "colours" | "gems" | "days", string>;
  ashubha: Record<"numbers" | "colours" | "gems" | "days", string>;
  dasha: { name: Name; text: string }[];
  /** One for each house, explained in title and about, then the grahas' subject. */
  topics: { house: number; name: string; rating: string; title?: string; about?: { title: string; text: string }[]; answers: Answer[] }[];
  /** What the questions come to; missing from an older server. */
  overview?: { label: string; title: string; counts: string[]; parts: { title: string; text: string }[]; choose: string };
  doshas: { id: string; name: string; present: boolean; status: string; text: string }[];
  gochar: { name: Name; rashi: Name; house: number; status: string }[];
  ghat?: { label: string; value: string }[];
  matters?: string[];
  mahadashas?: { name: Name; text: string }[];
  yoginis?: { name: Name; text: string }[];
}

/** A list of folk beliefs: [thing, meaning]. */
export interface Beliefs {
  note: string;
  about_title?: string;
  about?: string[];
  /** How the count of entries is written, with {n} for the number. */
  count_label?: string;
  entries: [string, string][];
}

type PatrikaKind = Record<"title" | "shloka" | "body", string>;

/** `/api/lagna`: a day's lagnas and the patrika sentences, names left as {name}. */
export interface Lagna {
  lagnas: { lagna: Name; navamsa: Name; start: string; muhurta: string }[];
  /** The day before, for the preparatory rites; each muhurta is a whole sentence. */
  previous?: { lagnas: Lagna["lagnas"] };
  patrika: Record<"invocation" | "panchanga" | "purvanga" | "closing" | "computed" | "east" | "north", string> & {
    vrata: PatrikaKind;
    vivah: PatrikaKind;
  };
}

/** A day of an uploaded panchanga as read, before a person approves it. */
export interface OfficialRow {
  date: string;
  values: Record<string, string>;
  problems: { field: string; reason: string }[] | null;
  /** Pictures of the printed values that have a problem. */
  cells?: Record<string, string>;
}

export interface OfficialDay {
  date: string;
  values: Record<string, string>;
  as_printed?: boolean;
}

export interface Gotra {
  name: string;
  name_ne: string;
  pravar: string;
  surnames: string[];
}

export interface Sait {
  year: number;
  occasions: (Omit<Name, "id"> & {
    id: string;
    /** Per cent of a printed panchanga the rules matched; 0 when not measured. */
    agreement: number;
    months: { month: number; name: string; name_ne: string; days: number[] }[];
  })[];
}
