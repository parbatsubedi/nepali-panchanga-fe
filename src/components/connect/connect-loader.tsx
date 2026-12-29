"use client";

import dynamic from "next/dynamic";

// Keys live in the browser, so this is never rendered on the server, and the
// cryptography is only downloaded by people who open this page.
const ConnectApp = dynamic(() => import("./connect-app"), {
  ssr: false,
  loading: () => <p role="status">खोल्दै…</p>,
});

export function ConnectLoader() {
  return <ConnectApp />;
}
