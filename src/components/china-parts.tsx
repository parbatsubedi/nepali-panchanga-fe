import type { GhatiPala, Kundali } from "@/lib/api/types";
import { dms } from "@/lib/china";
import type { findCity } from "@/lib/cities";
import { toNepaliDigits as ne } from "@/lib/format";

export type City = ReturnType<typeof findCity>;

export type People = Record<"name" | "father" | "mother" | "gotra" | "grandfather" | "address" | "jyotishi" | "contact", string> & {
  child: "पुत्र" | "पुत्री";
};

export interface ChinaProps {
  chart: Kundali;
  city: City;
  names: People;
}

export const blank = "..............................";

/** Short graha names by id, the lagna being 0. */
export const marks = ["ल", "सू", "चं", "मं", "बु", "गु", "शु", "श", "रा", "के"];

/** A value filled into the fixed text, coloured like a handwritten entry. */
export const V = ({ children }: { children: React.ReactNode }) => <b>{children}</b>;

export const ghati = (t: GhatiPala) => `${ne(t.ghati)} घ. ${ne(t.pala)} प.`;

/** 27.7172 as २७।४३, degrees and minutes. */
export const arc = (value: string) => {
  const [d, m] = dms(Number(value));
  return `${ne(d)}।${ne(m)}`;
};
