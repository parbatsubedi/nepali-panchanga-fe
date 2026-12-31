"use client";

import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useIsAdmin, useSignedIn } from "@/lib/signed-in";

/** Who is signed in, and what the account leads to. Official approval is for administrators. */
export function AccountSection() {
  const t = useTranslations("account");
  const name = useSignedIn();
  const admin = useIsAdmin();
  const links = [
    { href: "/connect", label: name ? t("profile") : t("signIn") },
    { href: "/account/gotra", label: t("gotra") },
    { href: "/account/days", label: t("days") },
    ...(admin ? [{ href: "/official", label: t("official") }] : []),
  ];
  return (
    <>
      {name && <p className="font-mono">{name}</p>}
      <ul className="divide-y border-y">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className="flex min-h-13 items-center justify-between gap-4 transition-colors duration-150 ease-out hover:bg-muted/40">
              {label}
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
