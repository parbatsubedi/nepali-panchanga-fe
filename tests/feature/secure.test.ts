/**
 * Users talking through the real calling API, with the browser's own code.
 * Needs a development API: CALLING_API_URL=http://127.0.0.1:8081 and
 * CALLING_API_LOG=<its log file>, where the sign-up codes are printed.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { registerEmail, signIn, startEmail, type Account } from "../../src/lib/secure/account";
import { createEngine } from "../../src/lib/secure/engine";
import { memoryStore } from "../../src/lib/secure/store";
import type { Conversation } from "../../src/lib/secure/types";

const url = process.env.CALLING_API_URL;
const base = `${url}/api`;
const run = String(Date.now()).slice(-7);
const password = "correct horse battery";

const code = (to: string) =>
  [...readFileSync(process.env.CALLING_API_LOG!, "utf8").matchAll(/"to":"([^"]+)","body":"[^"]*?(\d{6})/g)]
    .filter((match) => match[1] === to)
    .at(-1)![2];

async function user(name: string, digit: number) {
  const store = memoryStore();
  const phone = `+97798${digit}${run}`;
  const email = `${name}_${run}@yopmail.com`;
  const { registration_id } = await startEmail(base, phone, email);
  await registerEmail(store, base, {
    registration_id,
    email_code: code(email),
    first_name: name,
    last_name: run,
    password,
  });
  const account = await signIn(store, base, { identifier: phone, password });
  const engine = createEngine(store, base, account);
  await engine.publishPrekeys();
  return { store, username: account.username, account: account as Account, engine };
}

describe.skipIf(!url)("two and three people through the API", () => {
  it("chats one to one, in a group, and shares call keys", { timeout: 60_000 }, async () => {
    const [ram, sita, hari] = [await user("ram", 1), await user("sita", 2), await user("hari", 3)];

    const direct = await ram.engine.api.post<Conversation>("/conversations/direct", { user: sita.username });
    await ram.engine.send(direct.id, "नमस्ते सीता");
    await ram.engine.send(direct.id, "दोस्रो सन्देश");
    await sita.engine.sync();
    expect((await sita.engine.history(direct.id)).map((message) => message.text)).toEqual(["नमस्ते सीता", "दोस्रो सन्देश"]);
    await sita.engine.send(direct.id, "नमस्ते राम");
    await ram.engine.sync();
    expect((await ram.engine.history(direct.id)).at(-1)).toMatchObject({ text: "नमस्ते राम", mine: false });

    for (const other of [sita, hari]) {
      await ram.engine.api.post("/contacts", { username: other.username });
      await other.engine.api.post(`/contacts/${ram.account.userId}/accept`);
    }
    const group = await ram.engine.api.post<{ id: string }>("/groups", { name: "परिवार", users: [sita.username] });
    await ram.engine.send(group.id, "पहिलो");
    await sita.engine.sync();
    expect((await sita.engine.history(group.id)).map((message) => message.text)).toEqual(["पहिलो"]);

    // A newcomer reads from now on, not what came before.
    await ram.engine.api.post(`/groups/${group.id}/members`, { users: [hari.username] });
    await sita.engine.send(group.id, "हरि आयो");
    await ram.engine.send(group.id, "स्वागत");
    await hari.engine.sync();
    expect((await hari.engine.history(group.id)).map((message) => message.text)).toEqual(["हरि आयो", "स्वागत"]);

    // After a removal the keys change and the removed one gets nothing.
    await ram.engine.api.remove(`/groups/${group.id}/members/${hari.account.userId}`);
    await ram.engine.send(group.id, "गोप्य");
    await sita.engine.sync();
    await hari.engine.sync();
    expect((await sita.engine.history(group.id)).at(-1)?.text).toBe("गोप्य");
    expect((await hari.engine.history(group.id)).some((message) => message.text === "गोप्य")).toBe(false);

    const key = crypto.getRandomValues(new Uint8Array(32));
    await ram.engine.shareMediaKey(group.id, "call-1", key);
    await sita.engine.sync();
    expect((await sita.engine.mediaKeys("call-1"))[0]).toMatchObject({ deviceId: ram.account.deviceId });

    // Signing in again on the same browser keeps the device; a new one must wait.
    const again = await signIn(sita.store, base, { identifier: sita.username, password });
    expect(again.deviceId).toBe(sita.account.deviceId);
    const elsewhere = await signIn(memoryStore(), base, { identifier: sita.username, password });
    expect(elsewhere.deviceId).not.toBe(sita.account.deviceId);
    expect(elsewhere.identity).toBeUndefined();
  });
});
