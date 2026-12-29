"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toBase64, fromBase64 } from "@/lib/secure/bytes";
import type { Engine } from "@/lib/secure/engine";
import { deviceRecordBytes, safetyCode, sign } from "@/lib/secure/protocol";
import type { Contact, Device } from "@/lib/secure/types";
import { Field, Problem, Submit, useAction } from "./fields";

export const deviceCode = (signingKey: string | Uint8Array, dhKey: string | Uint8Array) =>
  safetyCode(
    typeof signingKey === "string" ? fromBase64(signingKey) : signingKey,
    typeof dhKey === "string" ? fromBase64(dhKey) : dhKey,
  );

/** Contacts by username, and this account's devices. */
export function People({
  engine,
  contacts,
  devices,
  reload,
  onChat,
}: {
  engine: Engine;
  contacts: Contact[];
  devices: Device[];
  reload: () => Promise<void>;
  onChat: (username: string) => void;
}) {
  const [sent, setSent] = useState(false);
  const { busy, problem, run } = useAction();
  const act = (work: () => Promise<unknown>) =>
    run(async () => {
      await work();
      await reload();
    });
  const pending = devices.filter((device) => device.status === "pending");

  function approve(device: Device) {
    const identity = engine.account.identity!;
    const record = deviceRecordBytes(engine.account.username, fromBase64(device.signing_key), fromBase64(device.dh_key));
    return engine.api.post(`/devices/${device.id}/approve`, { identity_signature: toBase64(sign(identity.secretKey, record)) });
  }

  return (
    <div className="space-y-4">
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          void act(async () => {
            await engine.api.post("/contacts", { username: String(new FormData(form).get("username")).trim() });
            form.reset();
            setSent(true);
          });
        }}
      >
        <div className="flex-1">
          <Field label="प्रयोगकर्ता नामबाट थप्नुहोस्" name="username" autoComplete="off" required />
        </div>
        <Submit busy={busy}>थप्नुहोस्</Submit>
      </form>
      <p role="status" className="text-sm text-muted-foreground">
        {sent ? "अनुरोध पठाइयो। स्वीकारेपछि सम्पर्कमा देखिन्छ।" : ""}
      </p>
      <Problem message={problem} />
      {contacts.length === 0 ? (
        <p className="text-sm text-muted-foreground">अझै सम्पर्क छैन। साथीको प्रयोगकर्ता नाम लेखेर अनुरोध पठाउनुहोस्।</p>
      ) : (
        <ul className="divide-y">
          {contacts.map((contact) => (
            <li key={contact.user_id} className="flex flex-wrap items-center gap-2 py-2">
              <span className="mr-auto">{contact.username}</span>
              {contact.status === "incoming" && (
                <Button onClick={() => act(() => engine.api.post(`/contacts/${contact.user_id}/accept`))}>स्वीकार्नुहोस्</Button>
              )}
              {contact.status === "outgoing" && <span className="text-xs text-muted-foreground">पर्खिँदै</span>}
              {contact.status === "accepted" && (
                <Button variant="outline" onClick={() => onChat(contact.username)}>
                  च्याट
                </Button>
              )}
              <Button variant="ghost" aria-label={`${contact.username} हटाउनुहोस्`} onClick={() => act(() => engine.api.remove(`/contacts/${contact.user_id}`))}>
                हटाउनुहोस्
              </Button>
            </li>
          ))}
        </ul>
      )}
      {pending.length > 0 && (
        <section className="space-y-2 border-t pt-4">
          <h2 className="text-sm font-medium">स्वीकृति पर्खिरहेका यन्त्र</h2>
          {engine.account.identity ? (
            <ul className="divide-y">
              {pending.map((device) => (
                <li key={device.id} className="space-y-2 py-2">
                  <p className="text-sm">नयाँ यन्त्रमा यही कोड देखिए मात्र स्वीकार्नुहोस्:</p>
                  <p className="font-mono text-sm tabular-nums">{deviceCode(device.signing_key, device.dh_key)}</p>
                  <div className="flex gap-2">
                    <Button onClick={() => act(() => approve(device))}>स्वीकार्नुहोस्</Button>
                    <Button variant="destructive" onClick={() => act(() => engine.api.remove(`/devices/${device.id}`))}>
                      अस्वीकार गर्नुहोस्
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">खाता बनाएको पहिलो यन्त्रबाट स्वीकार्नुहोस्।</p>
          )}
        </section>
      )}
    </div>
  );
}
