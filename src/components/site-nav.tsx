"use client";

import * as m from "motion/react-m";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useIsAdmin } from "@/lib/signed-in";

const items = [
  { href: "/", key: "calendar", match: /^\/($|patro|day)/ },
  { href: "/festivals", key: "festivals", match: /^\/festivals/ },
  { href: "/kundali", key: "kundali", match: /^\/kundali/ },
  { href: "/converter", key: "converter", match: /^\/converter/ },
  { href: "/official", key: "official", match: /^\/official/ },
] as const;

export function SiteNav() {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const admin = useIsAdmin();
  return (
    <nav aria-label={t("label")} className="-mx-3 flex gap-x-1 overflow-x-auto whitespace-nowrap [scrollbar-width:none]">
      {items.filter((item) => admin || item.key !== "official").map((item) => {
        const active = item.match.test(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="relative shrink-0 px-3 py-3 text-sm text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground aria-[current=page]:text-foreground"
          >
            {t(item.key)}
            {active && (
              <m.span
                layoutId="nav-indicator"
                className="absolute inset-x-3 bottom-0 h-0.5 bg-primary"
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
