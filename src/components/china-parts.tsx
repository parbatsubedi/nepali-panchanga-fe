import type { Kundali } from "@/lib/api/types";
import { dms } from "@/lib/china";
import type { findCity } from "@/lib/cities";
import { localDigits } from "@/lib/format";

export type City = ReturnType<typeof findCity>;

export type People = Record<"name" | "father" | "mother" | "gotra" | "grandfather" | "address" | "jyotishi" | "contact", string> & {
  child: "son" | "daughter";
};

export interface ChinaProps {
  chart: Kundali;
  city: City;
  names: People;
}

export const blank = "..............................";

/** A value filled into the fixed text, coloured like a handwritten entry. */
export const V = ({ children }: { children: React.ReactNode }) => <b>{children}</b>;

/** 27.7172 as 27।43, degrees and minutes, in the reader's digits. */
export const arc = (value: string, lang: string) => {
  const [d, m] = dms(Number(value));
  return `${localDigits(d, lang)}।${localDigits(m, lang)}`;
};
