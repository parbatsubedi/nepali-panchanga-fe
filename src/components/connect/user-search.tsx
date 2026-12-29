"use client";

import { MessageCircle, Search, UserPlus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { nameOf } from "@/lib/chat";
import type { Engine } from "@/lib/secure/engine";
import type { Contact } from "@/lib/secure/types";
import { Avatar } from "./avatar";
import { Dialog } from "./dialog";
import { Problem, useAction } from "./fields";

/** The server refuses fewer letters, so as not to list strangers. */
const MINIMUM = 3;

type Found = Omit<Contact, "status"> & { status: Contact["status"] | "" };

/** Finds people by name or username. */
export function UserSearch({
  engine,
  query,
  reload,
  onChat,
  onClose,
}: {
  engine: Engine;
  query: string;
  reload: () => Promise<void>;
  onChat: (username: string) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState(query);
  const [found, setFound] = useState<Found[] | null>(null);
  const { busy, problem, run } = useAction();
  const t = useTranslations("people");

  const ask = async () => setFound(await engine.api.get<Found[]>(`/users?q=${encodeURIComponent(text.trim())}`));
  const search = () => {
    if (text.trim().length >= MINIMUM) void run(ask);
  };
  const request = (work: () => Promise<unknown>) =>
    run(async () => {
      await work();
      await reload();
      await ask();
    });
  // What was already typed is searched at once.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(search, []);

  return (
    <Dialog label={t("search")} onClose={onClose}>
      <div className="mb-3 flex items-center">
        <h2 className="mr-auto font-heading text-xl">{t("search")}</h2>
        <Button type="button" variant="ghost" size="icon-lg" aria-label={t("close")} onClick={onClose}>
          <X />
        </Button>
      </div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          search();
        }}
      >
        <Input autoFocus aria-label={t("search")} aria-describedby="search-hint" value={text} maxLength={60} onChange={(event) => setText(event.target.value)} className="h-9" />
        <Button type="submit" size="icon-lg" aria-label={t("search")} disabled={busy || text.trim().length < MINIMUM}>
          <Search />
        </Button>
      </form>
      <p id="search-hint" className="mt-1 text-xs text-muted-foreground">
        {t("searchShort")}
      </p>
      <Problem message={problem} />
      <p role="status" className="mt-2 text-sm text-muted-foreground">
        {found?.length === 0 ? t("noMatch") : ""}
      </p>
      <ul className="max-h-[50dvh] divide-y overflow-y-auto">
        {found?.map((user) => (
          <li key={user.user_id} className="flex items-center gap-3 py-2">
            <Avatar initials={user.initials} />
            <span className="min-w-0 flex-1">
              <span className="block truncate">{nameOf(user)}</span>
              <span className="block truncate text-xs text-muted-foreground">@{user.username}</span>
            </span>
            {user.status === "" && (
              <Button variant="ghost" size="icon-lg" aria-label={t("addNamed", { name: nameOf(user) })} onClick={() => request(() => engine.api.post("/contacts", { username: user.username }))}>
                <UserPlus />
              </Button>
            )}
            {user.status === "incoming" && <Button onClick={() => request(() => engine.api.post(`/contacts/${user.user_id}/accept`))}>{t("accept")}</Button>}
            {user.status === "outgoing" && <span className="text-xs text-muted-foreground">{t("waiting")}</span>}
            {user.status === "accepted" && (
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label={t("chatNamed", { name: nameOf(user) })}
                onClick={() => {
                  onClose();
                  onChat(user.username);
                }}
              >
                <MessageCircle />
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
