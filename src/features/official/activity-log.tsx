"use client";

import { History } from "lucide-react";
import { Loading } from "@/components/loading";
import { EmptyState } from "@/components/empty-state";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createApi } from "@/lib/secure/api";

type Activity = { id: number; username: string; action: string; detail?: string; ip?: string; user_agent?: string; created_at: string };

/** The API sends this many at a time. */
const pageSize = 100;

/** Who signed in or changed their account, and from where; newest first. */
export function ActivityLog({ token }: { token: string }) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const [username, setUsername] = useState("");
  const [entries, setEntries] = useState<Activity[]>();
  const [more, setMore] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(
    (before?: number) => {
      const query = new URLSearchParams({ username, ...(before ? { before: String(before) } : {}) });
      createApi("/calling", token)
        .get<Activity[]>(`/admin/activity?${query}`)
        .then((page) => {
          setEntries((seen) => (before ? [...(seen ?? []), ...page] : page));
          setMore(page.length === pageSize);
          setMessage("");
        })
        .catch((error: Error) => setMessage(error.message));
    },
    [token, username],
  );
  useEffect(() => load(), [load]);

  const when = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kathmandu" });
  const said = (action: string) => {
    const key = `actions.${action}` as Parameters<typeof t>[0];
    return t.has(key) ? t(key) : action;
  };

  return (
    <section className="space-y-3">
      <h2 className="np-h2">{t("activity")}</h2>
      <form
        action={(form) => setUsername(String(form.get("username")).trim().toLowerCase())}
        className="flex max-w-md items-end gap-2"
      >
        <label className="flex-1 space-y-1 text-sm">
          <span className="block">{t("username")}</span>
          <Input name="username" autoComplete="off" className="h-11" />
        </label>
        <Button type="submit" variant="outline" className="h-11">
          {t("show")}
        </Button>
      </form>
      {!entries && !message && <Loading />}
      {entries?.length === 0 && <EmptyState icon={History}>{t("noActivity")}</EmptyState>}
      <ul className="divide-y border-y text-sm">
        {entries?.map((entry) => (
          <li key={entry.id} className="grid gap-x-4 gap-y-1 py-2 sm:grid-cols-12">
            <time dateTime={entry.created_at} className="font-mono tabular-nums text-muted-foreground sm:col-span-3">
              {when.format(new Date(entry.created_at))}
            </time>
            <span className="sm:col-span-2">{entry.username}</span>
            <span className="sm:col-span-3">
              {said(entry.action)}
              {entry.detail && <span className="text-muted-foreground"> ({entry.detail})</span>}
            </span>
            <span className="min-w-0 truncate text-muted-foreground sm:col-span-4" title={entry.user_agent}>
              <span className="font-mono">{entry.ip}</span> {entry.user_agent}
            </span>
          </li>
        ))}
      </ul>
      <p role="status" className="min-h-5 text-sm">
        {message}
      </p>
      {more && (
        <Button variant="ghost" onClick={() => load(entries?.at(-1)?.id)}>
          {t("older")}
        </Button>
      )}
    </section>
  );
}
