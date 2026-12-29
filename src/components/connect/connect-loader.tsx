"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";

function Opening() {
  const t = useTranslations("connect");
  return <p role="status">{t("opening")}</p>;
}

// Keys live in the browser, so this is never rendered on the server, and the
// cryptography is only downloaded by people who open this page.
const ConnectApp = dynamic(() => import("./connect-app"), {
  ssr: false,
  loading: () => <Opening />,
});

export function ConnectLoader() {
  return <ConnectApp />;
}
