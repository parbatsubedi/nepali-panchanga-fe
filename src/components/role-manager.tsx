"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createApi } from "@/lib/secure/api";

/** Who the administrators are, and how to add or remove one. */
export function RoleManager({ token }: { token: string }) {
  const t = useTranslations("admin");
  const [admins, setAdmins] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const load = useCallback(() => createApi("/calling", token).get<string[]>("/admin/admins").then(setAdmins), [token]);
  useEffect(() => {
    load().catch((error: Error) => setMessage(error.message));
  }, [load]);

  async function change(username: string, role: "admin" | "user") {
    try {
      await createApi("/calling", token).put(`/admin/users/${encodeURIComponent(username)}/role`, { role });
      setMessage(t(role === "admin" ? "added" : "removed", { username }));
      await load();
    } catch (error) {
      setMessage((error as Error).message);
    }
  }

  return (
    <section className="max-w-md space-y-3">
      <h2 className="section-title">{t("admins")}</h2>
      <ul className="divide-y border-y text-sm">
        {admins.map((username) => (
          <li key={username} className="flex min-h-11 items-center justify-between gap-3">
            <span>{username}</span>
            <Button variant="ghost" onClick={() => change(username, "user")}>
              {t("remove")}
            </Button>
          </li>
        ))}
      </ul>
      <form
        action={(form) => change(String(form.get("username")).trim().toLowerCase(), "admin")}
        className="flex items-end gap-2"
      >
        <label className="flex-1 space-y-1 text-sm">
          <span className="block">{t("username")}</span>
          <Input name="username" required autoComplete="off" className="h-11" />
        </label>
        <Button type="submit" className="h-11">
          {t("add")}
        </Button>
      </form>
      <p role="status" className="min-h-5 text-sm">
        {message}
      </p>
    </section>
  );
}
