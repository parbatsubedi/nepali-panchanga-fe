"use client";

import { MessagesSquare } from "lucide-react";
import { Loading } from "@/components/loading";
import { EmptyState } from "@/components/empty-state";
import { ArrowLeft, Phone, Send, Smile, Video } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Avatar } from "./avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EMOJI, nameOf, showsHeader, TYPING_EVERY } from "@/lib/chat";
import { fromBase64 } from "@/lib/secure/bytes";
import type { Engine } from "@/lib/secure/engine";
import { safetyCode } from "@/lib/secure/protocol";
import type { Contact, Member, Message, Puja, Roster } from "@/lib/secure/types";
import { Field, Problem, Submit, useAction } from "./fields";


/** Members, safety codes and what this person may change. */
function Details({
  engine,
  roster,
  puja,
  contacts,
  reload,
  onLeft,
}: {
  engine: Engine;
  roster: Roster;
  puja?: Puja;
  contacts: Contact[];
  reload: () => Promise<void>;
  onLeft: () => void;
}) {
  const [invite, setInvite] = useState("");
  const t = useTranslations("thread");
  const { busy, problem, run } = useAction();
  const manages = roster.role !== "member";
  const prefix = roster.kind === "puja" ? `/pujas/${roster.id}` : `/groups/${roster.id}`;
  const act = (work: () => Promise<unknown>) =>
    run(async () => {
      await work();
      await reload();
    });
  const inside = new Set(roster.members.map((member) => member.username));
  const addable = contacts.filter((contact) => contact.status === "accepted" && !inside.has(contact.username));
  const me = engine.account.userId;

  const remove = (member: Member) =>
    act(async () => {
      await engine.api.remove(`${prefix}/members/${member.user_id}`);
      if (member.user_id === me) onLeft();
    });

  return (
    <div className="space-y-4 border-b bg-muted/40 px-4 py-3">
      <ul className="divide-y">
        {roster.members.map((member) => (
          <li key={member.user_id} className="space-y-1 py-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-auto">
                {nameOf(member)} <span className="text-xs text-muted-foreground">{member.role === "member" ? "" : t(member.role)}</span>
              </span>
              {roster.kind !== "direct" && manages && member.role === "member" && (
                <Button variant="ghost" size="sm" onClick={() => act(() => engine.api.put(`${prefix}/members/${member.user_id}/role`, { role: "cohost" }))}>
                  {t("makeCohost")}
                </Button>
              )}
              {roster.kind !== "direct" && manages && member.user_id !== me && member.role !== "host" && (
                <Button variant="ghost" size="sm" onClick={() => remove(member)}>
                  {t("remove")}
                </Button>
              )}
            </div>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">{safetyCode(fromBase64(member.identity_key))}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        {t("safety")}
      </p>
      {roster.kind !== "direct" && manages && addable.length > 0 && (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const username = String(new FormData(event.currentTarget).get("username"));
            void act(() => engine.api.post(`${prefix}/members`, { users: [username] }));
          }}
        >
          <label className="flex-1 space-y-1 text-sm font-medium">
            <span className="block">{t("addFromContacts")}</span>
            <select name="username" className="h-9 w-full rounded-lg border border-input bg-background px-2">
              {addable.map((contact) => (
                <option key={contact.user_id} value={contact.username}>{nameOf(contact)}</option>
              ))}
            </select>
          </label>
          <Submit busy={busy}>{t("add")}</Submit>
        </form>
      )}
      {puja && manages && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() =>
                run(async () => setInvite((await engine.api.post<{ code: string }>(`${prefix}/invites`, { max_uses: 100, expires_in_hours: 72 })).code))
              }
            >
              {t("makeInvite")}
            </Button>
            {puja.status !== "ended" && (
              <Button variant="destructive" onClick={() => act(async () => { await engine.api.request("PATCH", prefix, { status: "ended" }); })}>
                {t("endPuja")}
              </Button>
            )}
          </div>
          {invite && <Field label={t("inviteFor")} value={invite} readOnly onFocus={(event) => event.target.select()} />}
        </div>
      )}
      {roster.kind !== "direct" && !(roster.kind === "puja" && roster.role === "host") && (
        <Button variant="destructive" onClick={() => remove(roster.members.find((member) => member.user_id === me)!)}>
          {t("leave")}
        </Button>
      )}
      <Problem message={problem} />
    </div>
  );
}

export function Thread({
  engine,
  conversationId,
  title,
  puja,
  contacts,
  version,
  typing,
  onTyping,
  onBack,
  onCall,
  onLeft,
  inCall,
}: {
  engine: Engine;
  conversationId: string;
  title: string;
  puja?: Puja;
  contacts: Contact[];
  /** Rises whenever something may have changed. */
  version: number;
  /** Ids of the others who are writing now. */
  typing: string[];
  onTyping: (on: boolean) => void;
  onBack: () => void;
  onCall: (video: boolean) => Promise<void>;
  onLeft: () => void;
  inCall: boolean;
}) {
  const [roster, setRoster] = useState<(Roster & { changed: string[] }) | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [changedKeys, setChangedKeys] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [details, setDetails] = useState(false);
  const { busy, problem, run } = useAction();
  // Shown at once, before the server has taken it.
  const [sending, setSending] = useState<{ to: string; text: string }>();
  const outgoing = sending?.to === conversationId ? sending.text : undefined;
  const end = useRef<HTMLDivElement>(null);
  const toldAt = useRef(0);
  const [picking, setPicking] = useState(false);
  const t = useTranslations("thread");
  const locale = useLocale();
  const clock = new Intl.DateTimeFormat(locale === "ne" ? "ne-NP" : "en-GB", { hour: "2-digit", minute: "2-digit" });

  const reload = useCallback(async () => {
    const [current, history] = await Promise.all([engine.roster(conversationId), engine.history(conversationId)]);
    setRoster(current);
    setMessages(history);
    if (current.changed.length > 0) setChangedKeys(current.changed);
  }, [engine, conversationId]);

  useEffect(() => {
    void run(reload);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run is new on every render
  }, [reload, version]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length, outgoing]);

  /** Says "typing" now and then while there are words, and takes it back when there are none. */
  function write(text: string) {
    setDraft(text);
    if (!text.trim()) {
      if (toldAt.current) onTyping(false);
      toldAt.current = 0;
    } else if (Date.now() - toldAt.current > TYPING_EVERY) {
      toldAt.current = Date.now();
      onTyping(true);
    }
  }

  const writers = (roster?.members ?? []).filter((member) => typing.includes(member.user_id)).map(nameOf);

  const startsCalls = roster && (roster.kind !== "puja" || roster.role !== "member");

  return (
    <section aria-label={title} className="flex h-[70dvh] min-h-96 flex-col">
      <header className="flex items-center gap-2 border-b py-2">
        <Button variant="ghost" size="icon-lg" className="md:hidden" aria-label={t("backToList")} onClick={onBack}>
          <ArrowLeft />
        </Button>
        <h2 className="mr-auto min-w-0 truncate font-heading text-2xl">{title}</h2>
        {!inCall && startsCalls && (
          <>
            <Button variant="outline" size="icon-lg" aria-label={t("audioCall")} onClick={() => run(() => onCall(false))}>
              <Phone />
            </Button>
            <Button size="icon-lg" aria-label={t("videoCall")} onClick={() => run(() => onCall(true))}>
              <Video />
            </Button>
          </>
        )}
        <Button variant="ghost" aria-expanded={details} onClick={() => setDetails(!details)}>
          {t("details")}
        </Button>
      </header>
      {changedKeys.length > 0 && (
        <p role="alert" className="border-b py-2 text-sm text-destructive">
          {t("keyChanged", { names: changedKeys.join(", ") })}
        </p>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {details && roster && (
          <Details engine={engine} roster={roster} puja={puja} contacts={contacts} reload={reload} onLeft={onLeft} />
        )}
        {!roster && !problem ? (
          <Loading />
        ) : messages.length === 0 && !outgoing ? (
          <EmptyState icon={MessagesSquare}>{t("empty")}</EmptyState>
        ) : (
          <div role="log" aria-label={t("messages")}>
          <ul className="py-4">
            {messages.map((message, index) => {
              // The last bubble of a run points back at whoever wrote it.
              const last = !messages[index + 1] || showsHeader(message, messages[index + 1]);
              const writer = roster?.members.find((member) => member.user_id === message.senderUserId);
              const name = writer ? nameOf(writer) : message.senderName;
              return (
              <li
                key={message.id}
                className={`${showsHeader(messages[index - 1], message) ? "mt-3 first:mt-0" : "mt-1"} ${message.mine ? "text-right" : ""}`}
              >
                {showsHeader(messages[index - 1], message) && (
                  <p className="text-xs text-muted-foreground">
                    {!message.mine && <Avatar initials={writer?.initials} className="mr-2 size-7 align-middle text-xs" />}
                    {message.mine ? t("you") : name} · <time className="tabular-nums">{clock.format(new Date(message.sentAt))}</time>
                  </p>
                )}
                <p className={`inline-block max-w-[65ch] whitespace-pre-wrap break-words rounded-3xl px-4 py-1.5 text-left ${message.mine ? "bg-secondary" : "border"} ${last ? (message.mine ? "rounded-br-sm" : "rounded-bl-sm") : ""}`}>
                  {message.failed ? <span className="text-muted-foreground">{t("unreadable")}</span> : message.text}
                </p>
              </li>
              );
            })}
            {outgoing && (
              <li className="mt-1 text-right">
                <p className="inline-block max-w-[65ch] whitespace-pre-wrap break-words rounded-3xl rounded-br-sm bg-secondary px-4 py-1.5 text-left opacity-60">
                  {outgoing}
                </p>
                <p className="text-xs text-muted-foreground">{t("sending")}</p>
              </li>
            )}
          </ul>
          </div>
        )}
        <div ref={end} />
      </div>
      <Problem message={problem} />
      {/* The line keeps its height, so that nothing jumps when someone starts. */}
      <p role="status" className="h-5 truncate text-xs text-muted-foreground">
        {writers.length > 0 && t("typing", { count: writers.length, names: writers.join(", ") })}
      </p>
      {picking && (
        <div role="group" aria-label={t("emoji")} className="flex max-h-32 flex-wrap overflow-y-auto border-t py-1">
          {EMOJI.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => write(draft + emoji)}
              className="size-11 rounded-full text-xl outline-none transition-colors duration-150 ease-out hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
      <form
        className="flex items-center gap-2 border-t py-3"
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (!text || busy) return;
          setSending({ to: conversationId, text });
          write("");
          void run(async () => {
            try {
              await engine.send(conversationId, text);
              await reload();
            } catch (error) {
              // Back into the box, so that nothing written is lost.
              setDraft((typed) => typed || text);
              throw error;
            } finally {
              setSending(undefined);
            }
          });
        }}
      >
        <Button type="button" variant="ghost" size="icon-lg" className="rounded-full" aria-label={t("emoji")} aria-expanded={picking} onClick={() => setPicking(!picking)}>
          <Smile />
        </Button>
        <Input aria-label={t("write")} placeholder={t("write")} value={draft} maxLength={4000} onChange={(event) => write(event.target.value)} className="h-10 rounded-full px-4" />
        <Button type="submit" size="icon-lg" className="rounded-full" disabled={busy || !draft.trim()} aria-label={t("send")}>
          <Send />
        </Button>
      </form>
    </section>
  );
}
