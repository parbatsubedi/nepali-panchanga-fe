"use client";

import * as m from "motion/react-m";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { sections } from "@/lib/nav";
import { useIsAdmin } from "@/lib/signed-in";

/** In the header above 700px, and as a tab bar at the bottom of a phone. */
export function SiteNav({ tabs }: { tabs?: boolean }) {
  const pathname = usePathname();
  const t = useTranslations("nav");
  const admin = useIsAdmin();
  return (
    <nav aria-label={t("label")} className={tabs ? "np-tabs sticky bottom-0 z-20" : undefined}>
      {sections
        .filter((item) => admin || item.key !== "official")
        .map(({ href, key, match, icon: Icon }) => {
          const active = match.test(pathname);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={tabs ? undefined : "relative"}>
              {tabs && <Icon className="size-5" aria-hidden />}
              {t(key)}
              {active && !tabs && (
                <m.span
                  layoutId="nav-indicator"
                  className="absolute inset-x-0 -bottom-px h-0.5 bg-primary"
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
            </Link>
          );
        })}
    </nav>
  );
}
