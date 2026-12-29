"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as m from "motion/react-m";

const items = [
  { href: "/", label: "पात्रो", match: /^\/($|patro|day)/ },
  { href: "/festivals", label: "चाडपर्व", match: /^\/festivals/ },
  { href: "/kundali", label: "कुण्डली", match: /^\/kundali/ },
  { href: "/converter", label: "मिति परिवर्तन", match: /^\/converter/ },
  { href: "/official", label: "आधिकारिक", match: /^\/official/ },
  { href: "/connect", label: "संवाद", match: /^\/connect/ },
];

export function SiteNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-wrap gap-x-1">
      {items.map((item) => {
        const active = item.match.test(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="relative px-3 py-4 text-sm text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground aria-[current=page]:text-foreground"
          >
            {item.label}
            {active && (
              <m.span
                layoutId="nav-indicator"
                className="absolute inset-x-3 -bottom-px h-0.5 bg-primary"
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
