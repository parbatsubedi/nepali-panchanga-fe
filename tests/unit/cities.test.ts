import { describe, expect, it } from "vitest";
import { choiceQuery } from "@/lib/choices";
import { cities, cityQuery, findCity } from "@/lib/cities";

describe("cities", () => {
  it("falls back to Kathmandu, which needs no query", () => {
    expect(findCity("nowhere").id).toBe("kathmandu");
    expect(findCity(undefined).id).toBe("kathmandu");
    expect(cityQuery("kathmandu")).toEqual({});
  });

  it("sends latitude, longitude and zone together", () => {
    expect(cityQuery("pokhara")).toEqual({ lat: "28.21", lon: "83.99", tz: "Asia/Kathmandu" });
  });

  it("has unique ids inside Nepal", () => {
    expect(new Set(cities.map((c) => c.id)).size).toBe(cities.length);
    for (const c of cities) {
      expect(Number(c.lat)).toBeGreaterThan(26);
      expect(Number(c.lat)).toBeLessThan(30.5);
      expect(Number(c.lon)).toBeGreaterThan(80);
      expect(Number(c.lon)).toBeLessThan(88.3);
    }
  });
});

describe("choiceQuery", () => {
  it("leaves out the defaults", () => {
    expect(choiceQuery("kathmandu", "surya")).toEqual({});
    expect(choiceQuery("pokhara", "drik")).toEqual({ lat: "28.21", lon: "83.99", tz: "Asia/Kathmandu", method: "drik" });
  });
});
