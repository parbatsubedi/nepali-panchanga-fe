import { describe, expect, it } from "vitest";
import { adjacentMonth, clockOn, observances, toNepaliDigits } from "@/lib/format";

describe("format", () => {
  it("writes Devanagari digits", () => {
    expect(toNepaliDigits("2083-07-22")).toBe("२०८३-०७-२२");
  });

  it("marks times that fall on another date", () => {
    expect(clockOn("2026-11-08T10:54:23+05:45", "2026-11-08")).toBe("10:54");
    expect(clockOn("2026-11-09T11:32:58+05:45", "2026-11-08")).toBe("11:32 (भोलिपल्ट)");
    expect(clockOn("2026-11-07T22:46:44+05:45", "2026-11-08")).toBe("22:46 (अघिल्लो दिन)");
  });

  it("steps across year boundaries", () => {
    expect(adjacentMonth(2083, 12, 1)).toEqual({ year: 2084, month: 1 });
    expect(adjacentMonth(2083, 1, -1)).toEqual({ year: 2082, month: 12 });
  });

  it("prefers published events over calculated festivals", () => {
    const festivals = [{ name_ne: "गणना" }];
    expect(observances({ events: [{ name_ne: "प्रकाशित" }], festivals })).toEqual({
      published: true,
      names: ["प्रकाशित"],
    });
    expect(observances({ events: [], festivals })).toEqual({ published: false, names: ["गणना"] });
  });
});
