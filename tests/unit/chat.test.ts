import { describe, expect, it } from "vitest";
import { showsHeader, initials, nameOf } from "../../src/lib/chat";

const at = (senderUserId: string, minute: number) => ({
  senderUserId,
  sentAt: new Date(Date.UTC(2026, 0, 1, 10, minute)).toISOString(),
});

describe("showsHeader", () => {
  it("names the first message", () => expect(showsHeader(undefined, at("a", 0))).toBe(true));
  it("stays quiet within five minutes", () => expect(showsHeader(at("a", 0), at("a", 5))).toBe(false));
  it("names again after more than five minutes", () => expect(showsHeader(at("a", 0), at("a", 6))).toBe(true));
  it("names a new writer at once", () => expect(showsHeader(at("a", 0), at("b", 0))).toBe(true));
});

it("names people and takes their initials, in either script", () => {
  expect(nameOf({ username: "sita", full_name: "" })).toBe("sita");
  expect(nameOf({ username: "sita", full_name: "Sita Rai" })).toBe("Sita Rai");
  expect(initials("Parbat Subedi")).toBe("PS");
  expect(initials("app_one")).toBe("AO");
  expect(initials("सीता राई")).toBe("सीरा");
});
