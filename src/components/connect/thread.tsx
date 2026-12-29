"use client";

import { ArrowLeft, Phone, Send, Video } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fromBase64 } from "@/lib/secure/bytes";
import type { Engine } from "@/lib/secure/engine";
import { safetyCode } from "@/lib/secure/protocol";
import type { Contact, Member, Message, Puja, Roster } from "@/lib/secure/types";
import { Field, Problem, Submit, useAction } from "./fields";

const clock = new Intl.DateTimeFormat("ne-NP", { hour: "2-digit", minute: "2-digit" });
const roles = { host: "आयोजक", cohost: "सह-आयोजक", member: "" };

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
                {member.username} <span className="text-xs text-muted-foreground">{roles[member.role]}</span>
              </span>
              {roster.kind !== "direct" && manages && member.role === "member" && (
                <Button variant="ghost" size="sm" onClick={() => act(() => engine.api.put(`${prefix}/members/${member.user_id}/role`, { role: "cohost" }))}>
                  सह-आयोजक बनाउनुहोस्
                </Button>
              )}
              {roster.kind !== "direct" && manages && member.user_id !== me && member.role !== "host" && (
                <Button variant="ghost" size="sm" onClick={() => remove(member)}>
                  हटाउनुहोस्
                </Button>
              )}
            </div>
            <p className="font-mono text-xs tabular-nums text-muted-foreground">{safetyCode(fromBase64(member.identity_key))}</p>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        सुरक्षा कोड भेटेर वा फोनमा मिलाउनुहोस्। मिल्यो भने बीचमा कसैले कुञ्जी फेरेको छैन।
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
            <span className="block">सम्पर्कबाट थप्नुहोस्</span>
            <select name="username" className="h-9 w-full rounded-lg border border-input bg-background px-2">
              {addable.map((contact) => (
                <option key={contact.user_id}>{contact.username}</option>
              ))}
            </select>
          </label>
          <Submit busy={busy}>थप्नुहोस्</Submit>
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
              निम्तो कोड बनाउनुहोस्
            </Button>
            {puja.status !== "ended" && (
              <Button variant="destructive" onClick={() => act(async () => { await engine.api.request("PATCH", prefix, { status: "ended" }); })}>
                पूजा समाप्त गर्नुहोस्
              </Button>
            )}
          </div>
          {invite && <Field label="निम्तो कोड (७२ घण्टा)" value={invite} readOnly onFocus={(event) => event.target.select()} />}
        </div>
      )}
      {roster.kind !== "direct" && !(roster.kind === "puja" && roster.role === "host") && (
        <Button variant="destructive" onClick={() => remove(roster.members.find((member) => member.user_id === me)!)}>
          बाहिरिनुहोस्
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
  const end = useRef<HTMLDivElement>(null);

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
  }, [messages.length]);

  const startsCalls = roster && (roster.kind !== "puja" || roster.role !== "member");

  return (
    <section aria-label={title} className="flex h-[70dvh] min-h-96 flex-col">
      <header className="flex items-center gap-2 border-b py-2">
        <Button variant="ghost" size="icon-lg" className="md:hidden" aria-label="सूचीमा फर्कनुहोस्" onClick={onBack}>
          <ArrowLeft />
        </Button>
        <h2 className="mr-auto min-w-0 truncate font-heading text-2xl tracking-[-0.025em]">{title}</h2>
        {!inCall && startsCalls && (
          <>
            <Button variant="outline" size="icon-lg" aria-label="अडियो कल" onClick={() => run(() => onCall(false))}>
              <Phone />
            </Button>
            <Button size="icon-lg" aria-label="भिडियो कल" onClick={() => run(() => onCall(true))}>
              <Video />
            </Button>
          </>
        )}
        <Button variant="ghost" aria-expanded={details} onClick={() => setDetails(!details)}>
          विवरण
        </Button>
      </header>
      {changedKeys.length > 0 && (
        <p role="alert" className="border-b py-2 text-sm text-destructive">
          {changedKeys.join(", ")} को सुरक्षा कोड फेरियो। अगाडि बढ्नुअघि विवरणमा मिलाउनुहोस्।
        </p>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {details && roster && (
          <Details engine={engine} roster={roster} puja={puja} contacts={contacts} reload={reload} onLeft={onLeft} />
        )}
        {messages.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">अझै सन्देश छैन। तल लेखेर कुरा सुरु गर्नुहोस्।</p>
        ) : (
          <div role="log" aria-label="सन्देश">
          <ul className="space-y-3 py-4">
            {messages.map((message) => (
              <li key={message.id} className={message.mine ? "text-right" : ""}>
                <p className="text-xs text-muted-foreground">
                  {message.mine ? "तपाईं" : message.senderName} · <time className="tabular-nums">{clock.format(new Date(message.sentAt))}</time>
                </p>
                <p className={`inline-block max-w-[65ch] whitespace-pre-wrap break-words rounded-lg px-3 py-1.5 text-left ${message.mine ? "bg-secondary" : "border"}`}>
                  {message.failed ? <span className="text-muted-foreground">यो सन्देश खोल्न सकिएन।</span> : message.text}
                </p>
              </li>
            ))}
          </ul>
          </div>
        )}
        <div ref={end} />
      </div>
      <Problem message={problem} />
      <form
        className="flex gap-2 border-t py-3"
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (!text || busy) return;
          void run(async () => {
            await engine.send(conversationId, text);
            setDraft("");
            await reload();
          });
        }}
      >
        <Input aria-label="सन्देश लेख्नुहोस्" placeholder="सन्देश लेख्नुहोस्" value={draft} maxLength={4000} onChange={(event) => setDraft(event.target.value)} className="h-9" />
        <Button type="submit" size="icon-lg" disabled={busy || !draft.trim()} aria-label="पठाउनुहोस्">
          <Send />
        </Button>
      </form>
    </section>
  );
}
