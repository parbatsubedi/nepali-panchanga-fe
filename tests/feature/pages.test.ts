/** Runs the built app against a stub API that replays recorded responses. Needs `next build`. */
import { spawn, type ChildProcess } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const fixture = (name: string) => readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url));
const routes: Record<string, Buffer> = {
  "/api/patro/day?bs=2083-07-22": fixture("day-2083-07-22"),
  "/api/patro/day?bs=2083-07-22&method=drik": fixture("day-2083-07-22-drik"),
  "/api/patro/day?bs=2083-07-22&lat=28.693&lon=80.6564&tz=Asia%2FKathmandu": fixture("day-2083-07-22-dhangadhi"),
  "/api/calendar/convert?bs=2083-01-01": fixture("convert-2083-01-01"),
  "/api/locations/70813": fixture("location-70813"),
};
const port = 3199;

const nepali = (body: Buffer) =>
  JSON.stringify(
    JSON.parse(body.toString(), (_, value: unknown) => {
      if (value && typeof value === "object" && !Array.isArray(value)) {
        for (const [key, text] of Object.entries(value as Record<string, unknown>)) {
          const plain = key.slice(0, -3);
          if (key.endsWith("_ne") && text && plain in value) (value as Record<string, unknown>)[plain] = text;
        }
      }
      return value;
    }),
  );

let api: Server;
let app: ChildProcess;

const page = async (path: string) => (await fetch(`http://127.0.0.1:${port}${path}`)).text();

beforeAll(async () => {
  api = createServer((req, res) => {
    const recorded = routes[req.url ?? ""];
    // As the API does: for Nepali every `name` takes the value of its `name_ne`.
    const body = recorded && req.headers["accept-language"] === "ne" ? nepali(recorded) : recorded;
    res.writeHead(body ? 200 : 400, { "content-type": "application/json" });
    res.end(body ?? '{"success":false}');
  });
  await new Promise<void>((resolve) => api.listen(0, "127.0.0.1", resolve));
  app = spawn("node_modules/.bin/next", ["start", "-p", String(port), "-H", "127.0.0.1"], {
    env: { ...process.env, API_URL: `http://127.0.0.1:${(api.address() as AddressInfo).port}` },
    stdio: "ignore",
  });
  for (let i = 0; i < 100; i++) {
    if (await page("/ne/converter").then(() => true, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("app did not start");
}, 30_000);

afterAll(() => {
  app?.kill();
  api?.close();
});

describe("pages", () => {
  it("shows a day's panchanga and degrees", async () => {
    const html = await page("/ne/day/2083-07-22");
    for (const text of ["लक्ष्मी पूजा", "चतुर्दशी", "सूर्योदयमा अंश", "06:19", "तिथि क्रम", "गणना विवरण", "sankranti-civil-v1", "ग्रह स्थिति", "बृहस्पति", "राहु"]) {
      expect(html).toContain(text);
    }
  });

  it("calculates for the chosen city", async () => {
    const res = await fetch(`http://127.0.0.1:${port}/ne/day/2083-07-22`, { headers: { cookie: "place=70813" } });
    const html = await res.text();
    const fixtureDay = JSON.parse(fixture("day-2083-07-22-dhangadhi").toString()).data;
    expect(html).toContain(fixtureDay.panchanga.sunrise.slice(11, 16));
    expect(html).toContain("आधुनिक गणना, धनगढी");
  });

  it("uses the chosen method", async () => {
    const res = await fetch(`http://127.0.0.1:${port}/ne/day/2083-07-22`, { headers: { cookie: "method=drik" } });
    expect(await res.text()).toContain("राशि (नाम र समय)");
  });

  it("asks for birth details without putting them in the address", async () => {
    const html = await page("/ne/kundali");
    expect(html).toContain("जन्म समय");
    expect(html).not.toContain('method="get"');
  });

  it("has a page of its own for the china", async () => {
    expect(await page("/ne/kundali/china")).toContain("<title>चिना");
    expect(await page("/en/kundali/china")).toContain("<title>चिना");
  });

  it("shows the upload form only after the administrator is checked", async () => {
    const html = await page("/ne/official");
    expect(html).toContain("प्रशासन");
    expect(html).not.toContain('type="file"');
  });

  it("converts a BS date", async () => {
    const html = await page("/ne/converter?bs=2083-01-01");
    expect(html).toContain("2026-04-14");
  });

  it("reports a date the API rejects", async () => {
    expect(await page("/ne/day/9999-01-01")).toContain("यो पेज वा मिति फेला परेन");
    expect(await page("/ne/converter?ad=1800-01-01")).toContain("यो मिति मान्य छैन");
  });

  it("says that the values are unverified calculations", async () => {
    expect(await page("/ne/converter")).toContain("आधिकारिक पात्रोसँग रुजु गरिएको छैन");
  });

  it("serves संवाद without rendering any key material on the server", async () => {
    const html = await page("/ne/connect");
    expect(html).toContain("खोल्दै");
    expect(html).toContain('href="/ne/connect"');
  });

  it("answers in English under /en, asking the API for English", async () => {
    const html = await page("/en/day/2083-07-22");
    for (const text of ['lang="en"', "Nepali Panchanga", "Degrees at sunrise", "Laxmi Puja", "Chaturdashi"]) {
      expect(html).toContain(text);
    }
  });

  it("sends an address without a language to Nepali, or to the one last chosen", async () => {
    const go = (cookie: string) =>
      fetch(`http://127.0.0.1:${port}/converter?bs=2083-01-01`, { redirect: "manual", headers: { cookie } });
    expect((await go("")).headers.get("location")).toBe("/ne/converter?bs=2083-01-01");
    expect((await go("NEXT_LOCALE=en")).headers.get("location")).toBe("/en/converter?bs=2083-01-01");
  });
});
