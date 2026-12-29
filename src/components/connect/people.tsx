"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toBase64, fromBase64 } from "@/lib/secure/bytes";
import type { Engine } from "@/lib/secure/engine";
import { deviceRecordBytes, safetyCode, sign } from "@/lib/secure/protocol";
import type { Contact, Device } from "@/lib/secure/types";
import { nameOf } from "@/lib/chat";
import { Avatar } from "./avatar";
import { Field, Problem, Submit, useAction } from "./fields";

export const deviceCode = (signingKey: string | Uint8Array, dhKey: string | Uint8Array) =>
  safetyCode(
    typeof signingKey === "string" ? fromBase64(signingKey) : signingKey,
    typeof dhKey === "string" ? fromBase64(dhKey) : dhKey,
  );

/** Contacts by username, and this account's devices. */
export function People({
  engine,
  me,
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
  me?: { username: string; first_name: string; last_name: string };
}) {
  const [sent, setSent] = useState(false);
  const { busy, problem, run } = useAction();
  const t = useTranslations("people");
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
      {me && (
        // Keyed so that the fields follow a name changed elsewhere.
        <form
          key={`${me.first_name} ${me.last_name}`}
          className="space-y-2 border-b pb-4"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            void act(() => engine.api.put("/me", { first_name: String(form.get("first_name")), last_name: String(form.get("last_name")) }));
          }}
        >
          <p className="text-sm text-muted-foreground">@{me.username}</p>
          <div className="grid grid-cols-2 gap-2">
            <Field label={t("firstName")} name="first_name" defaultValue={me.first_name} autoComplete="given-name" maxLength={40} required />
            <Field label={t("lastName")} name="last_name" defaultValue={me.last_name} autoComplete="family-name" maxLength={40} required />
          </div>
          <Submit busy={busy}>{t("saveName")}</Submit>
        </form>
      )}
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
          <Field label={t("addByName")} name="username" autoComplete="off" required />
        </div>
        <Submit busy={busy}>{t("add")}</Submit>
      </form>
      <p role="status" className="text-sm text-muted-foreground">
        {sent ? t("sent") : ""}
      </p>
      <Problem message={problem} />
      {contacts.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("none")}</p>
      ) : (
        <ul className="divide-y">
          {contacts.map((contact) => (
            <li key={contact.user_id} className="flex flex-wrap items-center gap-2 py-2">
              <Avatar name={nameOf(contact)} />
              <span className="mr-auto">
                {nameOf(contact)}
                <span className="block text-xs text-muted-foreground">@{contact.username}</span>
              </span>
              {contact.status === "incoming" && (
                <Button onClick={() => act(() => engine.api.post(`/contacts/${contact.user_id}/accept`))}>{t("accept")}</Button>
              )}
              {contact.status === "outgoing" && <span className="text-xs text-muted-foreground">{t("waiting")}</span>}
              {contact.status === "accepted" && (
                <Button variant="outline" onClick={() => onChat(contact.username)}>
                  {t("chat")}
                </Button>
              )}
              <Button variant="ghost" aria-label={t("removeNamed", { name: nameOf(contact) })} onClick={() => act(() => engine.api.remove(`/contacts/${contact.user_id}`))}>
                {t("remove")}
              </Button>
            </li>
          ))}
        </ul>
      )}
      {pending.length > 0 && (
        <section className="space-y-2 border-t pt-4">
          <h2 className="text-sm font-medium">{t("pendingDevices")}</h2>
          {engine.account.identity ? (
            <ul className="divide-y">
              {pending.map((device) => (
                <li key={device.id} className="space-y-2 py-2">
                  <p className="text-sm">{t("checkCode")}</p>
                  <p className="font-mono text-sm tabular-nums">{deviceCode(device.signing_key, device.dh_key)}</p>
                  <div className="flex gap-2">
                    <Button onClick={() => act(() => approve(device))}>{t("accept")}</Button>
                    <Button variant="destructive" onClick={() => act(() => engine.api.remove(`/devices/${device.id}`))}>
                      {t("reject")}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t("fromFirst")}</p>
          )}
        </section>
      )}
    </div>
  );
}
