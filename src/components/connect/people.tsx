"use client";

import { Users } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { MessageCircle, Search, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toBase64, fromBase64 } from "@/lib/secure/bytes";
import type { Engine } from "@/lib/secure/engine";
import { deviceRecordBytes, safetyCode, sign } from "@/lib/secure/protocol";
import type { Contact, Device } from "@/lib/secure/types";
import { nameOf } from "@/lib/chat";
import { Avatar } from "./avatar";
import { Dialog } from "./dialog";
import { UserSearch } from "./user-search";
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
  const [searching, setSearching] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Contact | null>(null);
  // A contact being removed leaves the list at once, and comes back if that fails.
  const [gone, setGone] = useState<string>();
  const { busy, problem, run } = useAction();
  const t = useTranslations("people");
  const ui = useTranslations("connect");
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
            <Field missing={ui("enterFirstName")} label={t("firstName")} name="first_name" defaultValue={me.first_name} autoComplete="given-name" maxLength={40} required />
            <Field missing={ui("enterLastName")} label={t("lastName")} name="last_name" defaultValue={me.last_name} autoComplete="family-name" maxLength={40} required />
          </div>
          <Submit busy={busy}>{t("saveName")}</Submit>
        </form>
      )}
      <form
        className="flex items-start gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setSearching(String(new FormData(event.currentTarget).get("query")));
        }}
      >
        <div className="flex-1">
          <Field missing={t("searchShort")} label={t("search")} name="query" autoComplete="off" minLength={3} hint={t("searchShort")} maxLength={60} required />
        </div>
        <Button type="submit" size="icon-lg" className="mt-6 size-11" aria-label={t("search")}>
          <Search />
        </Button>
      </form>
      {searching !== null && <UserSearch engine={engine} query={searching} reload={reload} onChat={onChat} onClose={() => setSearching(null)} />}
      <p className="text-sm tabular-nums text-muted-foreground">{t("count", { count: contacts.filter((contact) => contact.status === "accepted").length })}</p>
      <Problem message={problem} />
      {contacts.every((contact) => contact.user_id === gone) ? (
        <EmptyState icon={Users}>{t("none")}</EmptyState>
      ) : (
        <ul className="divide-y">
          {contacts.filter((contact) => contact.user_id !== gone).map((contact) => (
            <li key={contact.user_id} className="flex items-center gap-2 py-2">
              <Avatar initials={contact.initials} />
              <span className="min-w-0 flex-1">
                <span className="block truncate">{nameOf(contact)}</span>
                <span className="block truncate text-xs text-muted-foreground">@{contact.username}</span>
              </span>
              {contact.status === "incoming" && (
                <Button onClick={() => act(() => engine.api.post(`/contacts/${contact.user_id}/accept`))}>{t("accept")}</Button>
              )}
              {contact.status === "outgoing" && <span className="text-xs text-muted-foreground">{t("waiting")}</span>}
              {contact.status === "accepted" && (
                <Button variant="ghost" size="icon-lg" aria-label={t("chatNamed", { name: nameOf(contact) })} onClick={() => onChat(contact.username)}>
                  <MessageCircle />
                </Button>
              )}
              <Button variant="ghost" size="icon-lg" className="text-destructive" aria-label={t("removeNamed", { name: nameOf(contact) })} onClick={() => setRemoving(contact)}>
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {/* Removing is asked about first: the other person has to agree to come back. */}
      {removing && (
        <Dialog label={t("remove")} onClose={() => setRemoving(null)}>
          <p className="mb-4">{t("confirmRemove", { name: nameOf(removing) })}</p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" autoFocus onClick={() => setRemoving(null)}>
              {t("keep")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setRemoving(null);
                setGone(removing.user_id);
                void act(() => engine.api.remove(`/contacts/${removing.user_id}`)).finally(() => setGone(undefined));
              }}
            >
              {t("remove")}
            </Button>
          </div>
        </Dialog>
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
