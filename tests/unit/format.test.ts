import { describe, expect, it } from "vitest";
import { adjacentMonth, byHouse, clockOn, degreesMinutes, placement, toNepaliDigits } from "@/lib/format";

describe("format", () => {
  it("writes Devanagari digits", () => {
    expect(toNepaliDigits("2083-07-22")).toBe("२०८३-०७-२२");
  });

  it("marks times that fall on another date", () => {
    const other = { next: "भोलिपल्ट", previous: "अघिल्लो दिन" };
    expect(clockOn("2026-11-08T10:54:23+05:45", "2026-11-08", other)).toBe("10:54");
    expect(clockOn("2026-11-09T11:32:58+05:45", "2026-11-08", other)).toBe("11:32 (भोलिपल्ट)");
    expect(clockOn("2026-11-07T22:46:44+05:45", "2026-11-08", other)).toBe("22:46 (अघिल्लो दिन)");
  });

  it("steps across year boundaries", () => {
    expect(adjacentMonth(2083, 12, 1)).toEqual({ year: 2084, month: 1 });
    expect(adjacentMonth(2083, 1, -1)).toEqual({ year: 2082, month: 12 });
  });

  it("places a span inside the day, clipping what falls outside", () => {
    const day = ["2026-11-08T06:00:00+05:45", "2026-11-09T06:00:00+05:45"] as const;
    expect(placement("2026-11-07T11:00:00+05:45", "2026-11-08T12:00:00+05:45", ...day)).toEqual({ left: 0, width: 25 });
    expect(placement("2026-11-08T12:00:00+05:45", "2026-11-09T12:00:00+05:45", ...day)).toEqual({ left: 25, width: 75 });
    expect(placement("2026-11-07T01:00:00+05:45", "2026-11-08T05:00:00+05:45", ...day)).toBeNull();
  });

  it("writes degrees and minutes without rounding up", () => {
    expect(degreesMinutes(29.9999)).toBe("29° 59′");
    expect(degreesMinutes(1.0834)).toBe("1° 05′");
  });

  it("puts each graha in its house", () => {
    const houses = byHouse([{ id: 1, house: 8 }, { id: 6, house: 8 }, { id: 9, house: 12 }], (id) => ({ 1: "सू", 6: "शु", 9: "के" })[id]!);
    expect(houses).toHaveLength(12);
    expect(houses[7]).toEqual(["सू", "शु"]);
    expect(houses[11]).toEqual(["के"]);
    expect(houses[0]).toEqual([]);
  });
});
