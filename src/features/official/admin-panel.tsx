"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { ActivityLog } from "@/features/official/activity-log";
import { OfficialUpload } from "@/features/official/official-upload";
import { RoleManager } from "@/features/official/role-manager";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { fetchPermissions, type Permission } from "@/lib/permissions";
import { current } from "@/lib/secure/account";
import { ApiError } from "@/lib/secure/api";
import { browserStore } from "@/lib/secure/store";

type State = "checking" | "signedOut" | "forbidden" | "failed" | { token: string; permissions: Permission[] };

/** The admin tools, for the signed-in account that holds the permissions. */
export function AdminPanel() {
  const t = useTranslations("admin");
  const [state, setState] = useState<State>("checking");

  useEffect(() => {
    void (async () => {
      try {
        const account = await current(await browserStore());
        if (!account) return setState("signedOut");
        const permissions = await fetchPermissions(account.username, account.token);
        setState(permissions.length ? { token: account.token, permissions } : "forbidden");
      } catch (error) {
        setState(error instanceof ApiError && error.status === 401 ? "signedOut" : "failed");
      }
    })();
  }, []);

  if (state === "signedOut") {
    return (
      <div className="space-y-3">
        <p>{t("signedOut")}</p>
        <Link href="/connect" className={buttonVariants({ className: "h-11 px-4" })}>
          {t("signIn")}
        </Link>
      </div>
    );
  }
  if (typeof state === "string") return <p role="status">{t(state)}</p>;
  return (
    <div className="space-y-10">
      {state.permissions.includes("official:upload") && <OfficialUpload token={state.token} />}
      {state.permissions.includes("roles:manage") && <RoleManager token={state.token} />}
      {state.permissions.includes("activity:read") && <ActivityLog token={state.token} />}
    </div>
  );
}
