import { describe, expect, it } from "vitest";
import { choiceQuery } from "@/lib/choices";
import { kathmandu, placeId, placeQuery, toPlace } from "@/lib/places";

const pokhara = toPlace({
  id: 40504, parent_id: 405, kind: "metropolitan", name: "Pokhara Metropolitan City", name_ne: "पोखरा महानगरपालिका",
  latitude: 28.2103, longitude: 83.9914,
});

describe("places", () => {
  it("falls back to Kathmandu, which needs no query", () => {
    for (const junk of [undefined, "", "pokhara", "1;2", "-4"]) expect(placeId(junk)).toBe(kathmandu.id);
    expect(placeId("40504")).toBe(40504);
    expect(placeQuery(kathmandu)).toEqual({});
  });

  it("sends latitude, longitude and zone together", () => {
    expect(placeQuery(pokhara)).toEqual({ lat: "28.2103", lon: "83.9914", tz: "Asia/Kathmandu" });
  });
});

describe("choiceQuery", () => {
  it("leaves out the defaults", () => {
    expect(choiceQuery(kathmandu, "surya")).toEqual({});
    expect(choiceQuery(pokhara, "drik")).toEqual({ lat: "28.2103", lon: "83.9914", tz: "Asia/Kathmandu", method: "drik" });
  });
});
