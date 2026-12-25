import { describe, expect, it } from "vitest";
import { avakahada, ayana, dms, fromMoon, ghata, localMeanTime, nakshatraLord, ritu, span, varga } from "@/lib/china";

describe("china tables", () => {
  it("reads the avakahada of a birth", () => {
    // Krittika first pada, Moon in Mesha.
    expect(avakahada(3, 1, 1)).toEqual({ syllable: "अ", gana: "राक्षस", yoni: "मेष", nadi: "अन्त्य", varna: "क्षत्रिय", lord: "मंगल" });
  });

  it("shares gana and nadi equally among the 27 nakshatras", () => {
    const all = Array.from({ length: 27 }, (_, i) => avakahada(i + 1, 4, 12));
    for (const key of ["gana", "nadi"] as const) {
      const values = all.map((a) => a[key]);
      const counts = [...new Set(values)].map((v) => values.filter((x) => x === v).length);
      expect(counts).toEqual([9, 9, 9]);
    }
    const ganaOf = (name: string) => all.flatMap((a, i) => (a.gana === name ? [i + 1] : []));
    expect(ganaOf("देव")).toEqual([1, 5, 7, 8, 13, 15, 17, 22, 27]);
    expect(ganaOf("राक्षस")).toEqual([3, 9, 10, 14, 16, 18, 19, 23, 24]);
    expect(all.every((a) => a.syllable && a.yoni)).toBe(true);
  });

  it("names the season and half-year from the Sun's rashi", () => {
    expect([12, 1, 2, 4, 10].map(ritu)).toEqual(["वसन्त", "वसन्त", "ग्रीष्म", "वर्षा", "शिशिर"]);
    expect([10, 3, 4, 9].map(ayana)).toEqual(["उत्तरायण", "उत्तरायण", "दक्षिणायन", "दक्षिणायन"]);
  });

  it("counts houses from the Moon", () => {
    expect(fromMoon([{ id: 1, rashi: { id: 12 } }, { id: 2, rashi: { id: 1 } }], 1)).toEqual([
      { id: 1, house: 12 },
      { id: 2, house: 1 },
    ]);
  });

  it("finds the varga of a syllable", () => {
    expect(["अ", "घ", "चू", "डो", "नो", "मा", "ला", "हे"].map(varga)).toEqual(
      ["गरुड", "मार्जार", "सिंह", "श्वान", "सर्प", "मूषक", "मृग", "मेष"],
    );
  });

  it("splits degrees without rounding up", () => {
    expect(dms(29.99999)).toEqual([29, 59, 59]);
    expect(dms(3.125)).toEqual([3, 7, 30]);
  });
});

describe("printed china values", () => {
  it("gives the ghata of a rashi", () => {
    // Tula, as written on a published china.
    expect(ghata(7)).toEqual({ tithis: "४,९,१४", weekday: "बिही", nakshatra: "शतभिषा", lagna: "कन्या", moon: "धनु" });
    expect(ghata(3)).toMatchObject({ tithis: "२,७,१२", weekday: "सोम", nakshatra: "स्वाती", lagna: "कर्कट", moon: "कुम्भ" });
  });

  it("names the lord of a nakshatra", () => {
    expect([1, 3, 10, 27].map(nakshatraLord)).toEqual(["केतु", "सूर्य", "केतु", "बुध"]);
  });

  it("counts whole dasha years", () => {
    const end = new Date(Date.parse("2000-01-01T00:00:00Z") + 19 * 365.25 * 86_400_000).toISOString();
    expect(span("2000-01-01T00:00:00Z", end)).toEqual([19, 0, 0]);
  });

  it("gives the local mean time", () => {
    expect(localMeanTime("12:00", 86.25)).toBe("12:00");
    expect(localMeanTime("12:00", 85.25)).toBe("11:56");
  });
});
