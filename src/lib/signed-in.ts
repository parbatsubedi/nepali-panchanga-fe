"use client";

import { useSyncExternalStore } from "react";

/*
 * Who is signed in to messaging, as a plain name for the header. The keys stay in
 * the messaging store, which pages other than /connect must not have to load.
 */
const key = "account-name";
const changed = "accountchange";

function subscribe(notify: () => void) {
  addEventListener(changed, notify);
  addEventListener("storage", notify);
  return () => {
    removeEventListener(changed, notify);
    removeEventListener("storage", notify);
  };
}

export function rememberSignedIn(name: string | null) {
  try {
    if (name) localStorage.setItem(key, name);
    else localStorage.removeItem(key);
  } catch {
    return; // Storage is blocked: the header just keeps offering to sign in.
  }
  dispatchEvent(new Event(changed));
}

export const useSignedIn = () =>
  useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );
