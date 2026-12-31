import { describe, expect, it } from "vitest";
import { avakahada, ayana, dms, fromMoon, ritu, varga } from "@/features/documents/china";

describe("china tables", () => {
  it("reads the avakahada of a birth", () => {
    // Krittika first pada, Moon in Mesha.
    expect(avakahada(3, 1, 1)).toEqual({ syllable: "अ", gana: "rakshasa", yoni: "sheep", nadi: "antya", varna: "kshatriya", lord: "mars" });
  });

  it("shares gana and nadi equally among the 27 nakshatras", () => {
    const all = Array.from({ length: 27 }, (_, i) => avakahada(i + 1, 4, 12));
    for (const key of ["gana", "nadi"] as const) {
      const values = all.map((a) => a[key]);
      const counts = [...new Set(values)].map((v) => values.filter((x) => x === v).length);
      expect(counts).toEqual([9, 9, 9]);
    }
    const ganaOf = (name: string) => all.flatMap((a, i) => (a.gana === name ? [i + 1] : []));
    expect(ganaOf("deva")).toEqual([1, 5, 7, 8, 13, 15, 17, 22, 27]);
    expect(ganaOf("rakshasa")).toEqual([3, 9, 10, 14, 16, 18, 19, 23, 24]);
    expect(all.every((a) => a.syllable && a.yoni)).toBe(true);
  });

  it("names the season and half-year from the Sun's rashi", () => {
    expect([12, 1, 2, 4, 10].map(ritu)).toEqual(["vasanta", "vasanta", "grishma", "varsha", "shishira"]);
    expect([10, 3, 4, 9].map(ayana)).toEqual(["north", "north", "south", "south"]);
  });

  it("counts houses from the Moon", () => {
    expect(fromMoon([{ id: 1, rashi: { id: 12 } }, { id: 2, rashi: { id: 1 } }], 1)).toEqual([
      { id: 1, house: 12 },
      { id: 2, house: 1 },
    ]);
  });

  it("finds the varga of a syllable", () => {
    expect(["अ", "घ", "चू", "डो", "नो", "मा", "ला", "हे"].map(varga)).toEqual(
      ["garuda", "cat", "lion", "dog", "snake", "rat", "deer", "sheep"],
    );
  });

  it("splits degrees without rounding up", () => {
    expect(dms(29.99999)).toEqual([29, 59, 59]);
    expect(dms(3.125)).toEqual([3, 7, 30]);
  });
});
