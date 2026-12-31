"use client";

import { Flame, MessagesSquare } from "lucide-react";
import { Loading } from "@/components/loading";
import { EmptyState } from "@/components/empty-state";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Users } from "lucide-react";
import { Avatar } from "./avatar";
import { Button } from "@/components/ui/button";
import { TYPING_LIFE, nameOf } from "@/lib/chat";
import type { Account } from "@/lib/secure/account";
import { ApiError } from "@/lib/secure/api";
import type { CallSession } from "@/lib/secure/call";
import { createEngine } from "@/lib/secure/engine";
import type { Store } from "@/lib/secure/store";
import type { Call, Contact, Conversation, Device, Group, Puja, Ticket } from "@/lib/secure/types";
import { CallPanel } from "./call-panel";
import { useExplain } from "./copy";
import { Field, Problem, Submit, Tabs, useAction } from "./fields";
import { deviceCode, People } from "./people";
import { Thread } from "./thread";

type Tab = "chats" | "pujas" | "people";
type Item = { id: string; title: string; note?: string; username?: string; initials?: string };
type Me = { username: string; first_name: string; last_name: string };
type Lists = { me?: Me; contacts: Contact[]; devices: Device[]; chats: Item[]; groups: Group[]; pujas: Puja[] };
/** How long a tab may be hidden before its connection is closed. */
const HIDDEN_LIMIT = 60_000;

type ActiveCall = { session: CallSession; call: Call; names: Record<string, string>; canEnd: boolean; group: boolean };

const empty: Lists = { contacts: [], devices: [], chats: [], groups: [], pujas: [] };

export function Workspace({
  store,
  base,
  socketUrl,
  account,
  onSignOut,
}: {
  store: Store;
  base: string;
  socketUrl: string;
  account: Account;
  onSignOut: () => void;
}) {
  const [engine] = useState(() => createEngine(store, base, account));
  const [status, setStatus] = useState<"loading" | "pending" | "active">("loading");
  const [lists, setLists] = useState<Lists>(empty);
  const [tab, setTab] = useState<Tab>("chats");
  const [grouping, setGrouping] = useState(false);
  const [selected, setSelected] = useState("");
  const [version, setVersion] = useState(0);
  const [active, setActive] = useState<ActiveCall | null>(null);
  const [ringing, setRinging] = useState<Call | null>(null);
  const [online, setOnline] = useState(false);
  /** Who just left the group call; said for a few seconds. */
  const [exited, setExited] = useState("");
  useEffect(() => {
    if (!exited) return;
    const timer = setTimeout(() => setExited(""), 4000);
    return () => clearTimeout(timer);
  }, [exited]);
  const [trouble, setTrouble] = useState("");
  const t = useTranslations("connect");
  const explain = useExplain();
  const locale = useLocale();
  const day = new Intl.DateTimeFormat(locale === "ne" ? "ne-NP" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const activeRef = useRef<ActiveCall | null>(null);
  const socketRef = useRef<WebSocket | null>(null);
  /** Who is writing, by conversation. */
  const [typing, setTyping] = useState<Record<string, string[]>>({});
  const typingTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const setWriter = useCallback((conversationId: string, userId: string, on: boolean) => {
    setTyping((current) => {
      const others = (current[conversationId] ?? []).filter((id) => id !== userId);
      return { ...current, [conversationId]: on ? [...others, userId] : others };
    });
  }, []);

  /** A writer is forgotten when nothing more is heard from them. */
  const noteTyping = useCallback(
    (conversationId: string, userId: string, on: boolean) => {
      const key = `${conversationId}:${userId}`;
      clearTimeout(typingTimers.current.get(key));
      if (on) typingTimers.current.set(key, setTimeout(() => setWriter(conversationId, userId, false), TYPING_LIFE));
      setWriter(conversationId, userId, on);
    },
    [setWriter],
  );

  const sendTyping = useCallback((conversationId: string, on: boolean) => {
    const socket = socketRef.current;
    if (socket?.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify({ type: "typing", data: { conversation_id: conversationId, active: on } }));
  }, []);
  const { busy, problem, run } = useAction();
  const joining = useAction();

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const reload = useCallback(async () => {
    const [me, contacts, conversations, groups, pujas] = await Promise.all([
      engine.api.get<{ user: Me; devices: Device[] }>("/me"),
      engine.api.get<Contact[]>("/contacts"),
      engine.api.get<Conversation[]>("/conversations"),
      engine.api.get<Group[]>("/groups"),
      engine.api.get<Puja[]>("/pujas"),
    ]);
    const chats = await Promise.all(
      conversations
        .filter((conversation) => conversation.kind === "direct")
        .map(async (conversation) => {
          const roster = await engine.roster(conversation.id);
          const other = roster.members.find((member) => member.user_id !== account.userId);
          return { id: conversation.id, title: other ? nameOf(other) : "?", username: other?.username, initials: other?.initials };
        }),
    );
    setLists({ me: me.user, contacts, devices: me.devices, chats, groups, pujas });
    setVersion((current) => current + 1);
  }, [engine, account.userId]);

  const refresh = useCallback(async () => {
    try {
      await engine.sync();
      await reload();
      setTrouble("");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) onSignOut();
      else setTrouble(explain(error));
    }
  }, [engine, reload, onSignOut, explain]);

  /* A new browser waits here until the first device approves it. */
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function check() {
      try {
        const me = await engine.api.get<{ devices: Device[] }>("/me");
        const mine = me.devices.find((device) => device.id === account.deviceId);
        if (stopped) return;
        if (mine?.status === "active") {
          await engine.publishPrekeys();
          setStatus("active");
          return;
        }
        setStatus("pending");
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return onSignOut();
        setTrouble(explain(error));
      }
      timer = setTimeout(check, 4000);
    }
    void check();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [engine, account.deviceId, onSignOut, explain]);

  const hangUp = useCallback(async () => {
    const current = activeRef.current;
    activeRef.current = null;
    setActive(null);
    if (!current) return;
    await current.session.leave();
    // The server ends a call that is left with one person; one already over answers 404.
    await engine.api.post(`/calls/${current.call.id}/leave`).catch(() => {});
  }, [engine]);

  /* The socket only says that something changed; the data is then fetched. */
  useEffect(() => {
    if (status !== "active") return;
    let socket: WebSocket;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    let delay = 1000;
    /** Set while a long-hidden tab holds no connection. */
    let resting = false;
    let hidden: ReturnType<typeof setTimeout>;
    function connect() {
      socket = new WebSocket(socketUrl);
      socketRef.current = socket;
      socket.onopen = () => socket.send(JSON.stringify({ type: "auth", data: { token: account.token } }));
      socket.onmessage = (event) => {
        const frame = JSON.parse(event.data as string) as { type: string; data?: unknown };
        if (frame.type === "ready") {
          delay = 1000;
          setOnline(true);
        }
        if (frame.type === "typing") {
          const data = frame.data as { conversation_id: string; user_id: string; active: boolean };
          noteTyping(data.conversation_id, data.user_id, data.active);
        }
        if (frame.type === "call.ringing") {
          const call = frame.data as Call;
          if (call.started_by !== account.userId) setRinging(call);
        }
        if (frame.type === "call.ended") {
          const { call_id } = frame.data as { call_id: string };
          setRinging((current) => (current?.id === call_id ? null : current));
          if (activeRef.current?.call.id === call_id) void hangUp();
        }
        if (frame.type === "roster.changed") void activeRef.current?.session.rekey();
        if (frame.type === "prekeys.low") void engine.publishPrekeys();
        if (["ready", "message.new", "roster.changed", "contacts.changed", "puja.changed", "device.changed"].includes(frame.type)) {
          void refresh();
        }
      };
      socket.onclose = () => {
        setOnline(false);
        if (stopped || resting) return;
        void refresh();
        timer = setTimeout(connect, delay);
        delay = Math.min(delay * 2, 30_000);
      };
    }
    /* Nobody is looking at a hidden tab, so the server need not keep it. A running call stays. */
    function onVisibility() {
      clearTimeout(hidden);
      if (document.visibilityState === "hidden") {
        hidden = setTimeout(() => {
          if (activeRef.current) return;
          resting = true;
          clearTimeout(timer);
          socket.close();
        }, HIDDEN_LIMIT);
      } else if (resting) {
        resting = false;
        connect();
      }
    }
    connect();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopped = true;
      clearTimeout(timer);
      clearTimeout(hidden);
      document.removeEventListener("visibilitychange", onVisibility);
      socket.close();
    };
  }, [status, socketUrl, account.token, account.userId, engine, refresh, hangUp, noteTyping]);

  useEffect(() => () => void activeRef.current?.session.leave(), []);

  async function join(conversationId: string, call: Call, video: boolean) {
    await hangUp();
    const ticket = await engine.api.post<Ticket>(`/calls/${call.id}/token`);
    // Loaded only when a call starts: the media library is large.
    const { joinCall } = await import("@/lib/secure/call");
    const session = await joinCall(engine, conversationId, ticket, video);
    const roster = await engine.roster(conversationId);
    const names = Object.fromEntries(roster.members.flatMap((member) => (member.devices ?? []).map((device) => [device.id, nameOf(member)])));
    const next = { session, call, names, canEnd: roster.kind === "direct" || roster.role !== "member" || call.started_by === account.userId, group: roster.kind !== "direct" };
    activeRef.current = next;
    setActive(next);
    setRinging(null);
  }

  async function startCall(video: boolean) {
    const call = await engine.api.post<Call>(`/conversations/${selected}/calls`, { video });
    await join(selected, call, call.video);
  }

  async function open(path: string, body: unknown) {
    const created = await engine.api.post<{ id: string }>(path, body);
    await reload();
    setSelected(created.id);
  }

  if (status === "loading") return trouble ? <p role="status">{trouble}</p> : <Loading />;

  if (status === "pending") {
    return (
      <div className="max-w-md space-y-4">
        <h1 className="font-heading text-3xl">{t("approveTitle")}</h1>
        <p>{t("approveText")}</p>
        <p className="font-mono text-lg tabular-nums">{deviceCode(account.signing.publicKey, account.dh.publicKey)}</p>
        <Button variant="outline" onClick={onSignOut}>
          {t("logOutLong")}
        </Button>
      </div>
    );
  }

  // Chats holds every conversation, one to one and group alike.
  const groups: Item[] = lists.groups.map((group) => ({ id: group.id, title: group.name, initials: group.initials }));
  const items: Item[] =
    tab === "chats"
      ? [...lists.chats, ...groups]
      : lists.pujas.map((puja) => ({
            id: puja.id,
            title: puja.title,
            note: puja.status === "ended" ? t("ended") : day.format(new Date(puja.starts_at)),
          }));
  const all = [...lists.chats, ...groups, ...lists.pujas];
  const title = all.find((item) => item.id === selected)?.title;
  const waiting =
    lists.contacts.filter((contact) => contact.status === "incoming").length +
    lists.devices.filter((device) => device.status === "pending").length;
  const accepted = lists.contacts.filter((contact) => contact.status === "accepted");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto font-heading text-3xl">{t("title")}</h1>
        <p role="status" className="text-sm text-muted-foreground">
          {lists.me ? nameOf({ username: lists.me.username, full_name: `${lists.me.first_name} ${lists.me.last_name}`.trim() }) : account.username} · {online ? t("online") : t("connecting")}
        </p>
        <Button variant="ghost" onClick={() => hangUp().then(onSignOut)}>
          {t("logOut")}
        </Button>
      </div>
      <Problem message={trouble} />
      {ringing && active?.call.id !== ringing.id && (
        <div role="alert" aria-label={t("incomingCall")} className="flex flex-wrap items-center gap-3 border-y bg-muted/40 px-3 py-2">
          <p className="mr-auto">
            {t(ringing.video ? "ringingVideo" : "ringingAudio", { name: all.find((item) => item.id === ringing.conversation_id)?.title ?? "" })}
          </p>
          <Button
            disabled={busy}
            onClick={() =>
              run(async () => {
                setSelected(ringing.conversation_id);
                await join(ringing.conversation_id, ringing, ringing.video);
              })
            }
          >
            {t("answer")}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              void engine.api.post(`/calls/${ringing.id}/decline`).catch(() => {});
              setRinging(null);
            }}
          >
            {t("notNow")}
          </Button>
        </div>
      )}
      <Problem message={problem} />
      {/* Stays after the call has closed, which it does when only one is left. */}
      <p role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {exited && <span className="rounded-full bg-foreground px-4 py-2 text-sm text-background">{t("exited", { name: exited })}</span>}
      </p>
      {active && (
        <CallPanel
          session={active.session}
          names={active.names}
          canEnd={active.canEnd}
          onExit={active.group ? setExited : undefined}
          onLeave={hangUp}
          onEnd={() => run(() => engine.api.post(`/calls/${active.call.id}/end`).then(hangUp))}
        />
      )}
      <div className="grid gap-6 md:grid-cols-12">
        <div className={`space-y-3 md:col-span-4 ${selected ? "hidden md:block" : ""}`}>
          <Tabs
            name={t("list")}
            value={tab}
            onChange={setTab}
            options={[
              { value: "chats", label: t("chats") },
              { value: "pujas", label: t("pujas") },
              { value: "people", label: t("people"), badge: waiting },
            ]}
          />
          {tab === "people" ? (
            <People
              engine={engine}
              me={lists.me}
              contacts={lists.contacts}
              devices={lists.devices}
              reload={reload}
              onChat={(username) =>
                run(async () => {
                  await open("/conversations/direct", { user: username });
                  setTab("chats");
                })
              }
            />
          ) : (
            <>
              {items.length === 0 ? (
                <EmptyState icon={tab === "pujas" ? Flame : MessagesSquare}>
                  {tab === "chats" && t("noChats")}
                  {tab === "pujas" && t("noPujas")}
                </EmptyState>
              ) : (
                <ul className="divide-y">
                  {items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-current={item.id === selected}
                        onClick={() => setSelected(item.id)}
                        className="flex min-h-12 w-full items-center gap-3 px-2 py-1.5 text-left outline-none transition-colors duration-150 ease-out hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-current:bg-muted"
                      >
                        <Avatar initials={item.initials} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{item.title}</span>
                          {item.username && <span className="block truncate text-xs text-muted-foreground">@{item.username}</span>}
                        </span>
                        {item.note && <span className="shrink-0 text-xs text-muted-foreground">{item.note}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {tab === "chats" && (
                <Button variant="ghost" aria-expanded={grouping} onClick={() => setGrouping(!grouping)}>
                  <Users /> {t("createGroup")}
                </Button>
              )}
              {tab === "chats" && grouping && (
                <form
                  className="space-y-3 border-t pt-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const form = event.currentTarget;
                    const data = new FormData(form);
                    void run(async () => {
                      await open("/groups", { name: data.get("name"), users: data.getAll("users") });
                      form.reset();
                      setGrouping(false);
                    });
                  }}
                >
                  <Field missing={t("enterGroupName")} label={t("groupName")} name="name" required />
                  {accepted.length > 0 && (
                    <fieldset className="space-y-1">
                      <legend className="text-sm font-medium">{t("members")}</legend>
                      {accepted.map((contact) => (
                        <label key={contact.user_id} className="flex min-h-8 items-center gap-2 text-sm">
                          <input type="checkbox" name="users" value={contact.username} />
                          {nameOf(contact)}
                        </label>
                      ))}
                    </fieldset>
                  )}
                  <Submit busy={busy}>{t("createGroup")}</Submit>
                </form>
              )}
              {tab === "pujas" && (
                <div className="space-y-4 border-t pt-3">
                  <form
                    className="flex items-start gap-2 [&>button]:mt-6 [&>button]:h-11"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const form = event.currentTarget;
                      void joining.run(async () => {
                        await open("/pujas/join", { code: String(new FormData(form).get("code")).trim() });
                        form.reset();
                      });
                    }}
                  >
                    <div className="flex-1">
                      <Field missing={t("enterInvite")} label={t("inviteCode")} name="code" autoComplete="off" error={joining.problem} required />
                    </div>
                    <Submit busy={joining.busy}>{t("join")}</Submit>
                  </form>
                  <form
                    className="space-y-3 border-t pt-3"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const form = event.currentTarget;
                      const data = new FormData(form);
                      void run(async () => {
                        await open("/pujas", {
                          title: data.get("title"),
                          starts_at: new Date(String(data.get("starts_at"))).toISOString(),
                          attendees_can_publish: data.has("publish"),
                        });
                        form.reset();
                      });
                    }}
                  >
                    <Field missing={t("enterPujaName")} label={t("pujaName")} name="title" required />
                    <Field missing={t("choosePujaTime")} label={t("pujaTime")} name="starts_at" type="datetime-local" required />
                    <label className="flex min-h-8 items-center gap-2 text-sm">
                      <input type="checkbox" name="publish" /> {t("everyonePublishes")}
                    </label>
                    <Submit busy={busy}>{t("createPuja")}</Submit>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
        <div className={`md:col-span-8 ${selected ? "" : "hidden md:block"}`}>
          {selected && title !== undefined ? (
            <Thread
              key={selected}
              engine={engine}
              conversationId={selected}
              title={title}
              puja={lists.pujas.find((puja) => puja.id === selected)}
              contacts={lists.contacts}
              version={version}
              typing={typing[selected] ?? []}
              onTyping={(on) => sendTyping(selected, on)}
              inCall={active?.call.conversation_id === selected}
              onBack={() => setSelected("")}
              onCall={startCall}
              onLeft={() => {
                setSelected("");
                void refresh();
              }}
            />
          ) : (
            <p className="border-t py-8 text-center text-sm text-muted-foreground">{t("pick")}</p>
          )}
        </div>
      </div>
    </div>
  );
}
