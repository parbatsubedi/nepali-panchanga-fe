import type { Kundali } from "@/lib/api/types";
import { dms } from "@/features/documents/china";
import type { Place } from "@/lib/places";
import { localDigits } from "@/lib/format";

export type City = Place;

export type People = Record<"name" | "father" | "mother" | "gotra" | "grandfather" | "address" | "jyotishi" | "contact", string> & {
  child: "son" | "daughter";
  /** Which pregnancy the child is of, "1" to "10"; empty when not stated. */
  garbha: string;
};

export interface ChinaProps {
  chart: Kundali;
  city: City;
  names: People;
  /** Which page to write; the china unless said otherwise. */
  doc?: "china" | "tippan";
}

export const blank = "..............................";

/** A value filled into the fixed text, coloured like a handwritten entry. */
export const V = ({ children }: { children: React.ReactNode }) => <b>{children}</b>;

/** 27.7172 as 27।43, degrees and minutes, in the reader's digits. */
export const arc = (value: string, lang: string) => {
  const [d, m] = dms(Number(value));
  return `${localDigits(d, lang)}।${localDigits(m, lang)}`;
};
