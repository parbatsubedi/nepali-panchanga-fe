"use client";

import { useSyncExternalStore } from "react";

/*
 * Who is signed in, for the header: a plain name and whether to offer the admin
 * page. The keys stay in the messaging store, which other pages must not have to
 * load. Only what is shown depends on this; the API checks every request itself.
 */
const nameKey = "account-name";
const adminKey = "account-admin";
const changed = "accountchange";

function subscribe(notify: () => void) {
  addEventListener(changed, notify);
  addEventListener("storage", notify);
  return () => {
    removeEventListener(changed, notify);
    removeEventListener("storage", notify);
  };
}

export function rememberSignedIn(name: string | null, admin = false) {
  try {
    if (name) localStorage.setItem(nameKey, name);
    else localStorage.removeItem(nameKey);
    if (name && admin) localStorage.setItem(adminKey, "1");
    else localStorage.removeItem(adminKey);
  } catch {
    return; // Storage is blocked: the header just keeps offering to sign in.
  }
  dispatchEvent(new Event(changed));
}

const useStored = (key: string) =>
  useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );

export const useSignedIn = () => useStored(nameKey);
export const useIsAdmin = () => useStored(adminKey) === "1";
