"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { fetchPermissions } from "@/lib/permissions";
import { current, signOut, type Account } from "@/lib/secure/account";
import { browserStore, type Store } from "@/lib/secure/store";
import { rememberSignedIn } from "@/lib/signed-in";
import { holdTab } from "@/lib/single-tab";
import { SignIn } from "./sign-in";
import { Workspace } from "./workspace";

const base = "/calling";

const socketUrl = () =>
  process.env.NEXT_PUBLIC_WS_URL ?? `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}${base}/ws`;

/** The header shows the name at once, and the admin link when the API says so. */
function announce(account: Account | undefined) {
  rememberSignedIn(account?.username ?? null);
  if (account) void fetchPermissions(account.username, account.token).catch(() => {});
}

export default function ConnectApp() {
  const [store, setStore] = useState<Store | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [blocked, setBlocked] = useState<"" | "needHttps" | "movedTab">("");
  // Goes up each time the person asks for messages back in this tab.
  const [turn, setTurn] = useState(0);
  const t = useTranslations("connect");

  useEffect(() => {
    if (!navigator.locks || !window.isSecureContext) {
      queueMicrotask(() => setBlocked("needHttps"));
      return;
    }
    let here = true;
    const channel = new BroadcastChannel("puja-connect");
    const open = async () => {
      const opened = await browserStore();
      const found = await current(opened);
      if (!here) return;
      setStore(opened);
      setAccount(found ?? null);
      announce(found);
      setBlocked("");
    };
    const stop = holdTab(navigator.locks, channel, () => void open(), () => {
      here = false;
      setStore(null);
      setBlocked("movedTab");
    });
    return () => {
      here = false;
      stop();
      channel.close();
    };
  }, [turn]);

  const leave = useCallback(async () => {
    if (store && account) await signOut(store, base, account);
    setAccount(null);
    rememberSignedIn(null);
  }, [store, account]);

  // Field borders at 3:1 against the page, and 44px touch targets on small screens.
  const frame = "[--input:#8f877d] dark:[--input:#6b6670] max-md:[&_button]:min-h-11 max-md:[&_input:not([type=checkbox])]:min-h-11";

  if (blocked === "movedTab") {
    return (
      <div role="alert" className="flex flex-col items-start gap-3">
        <p>{t(blocked)}</p>
        <button
          type="button"
          className="min-h-11 rounded-md border border-border px-4 font-medium transition-transform duration-100 active:scale-[0.98]"
          onClick={() => {
            setBlocked("");
            setTurn((value) => value + 1);
          }}
        >
          {t("useHere")}
        </button>
      </div>
    );
  }
  if (blocked) return <p role="alert">{t(blocked)}</p>;
  if (!store) return <p role="status">{t("opening")}</p>;
  return (
    <div className={frame}>
      {account ? (
        <Workspace key={account.deviceId} store={store} base={base} socketUrl={socketUrl()} account={account} onSignOut={leave} />
      ) : (
        <SignIn store={store} base={base} onDone={(signedIn) => {
            setAccount(signedIn);
            announce(signedIn);
          }} />
      )}
    </div>
  );
}
