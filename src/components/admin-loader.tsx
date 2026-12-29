"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";

function Checking() {
  const t = useTranslations("admin");
  return <p role="status">{t("checking")}</p>;
}

// The session lives in the browser, so there is nothing to render on the server.
const AdminPanel = dynamic(() => import("./admin-panel").then((loaded) => loaded.AdminPanel), {
  ssr: false,
  loading: () => <Checking />,
});

export function AdminLoader() {
  return <AdminPanel />;
}
