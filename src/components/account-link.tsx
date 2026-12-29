"use client";

import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useSignedIn } from "@/lib/signed-in";
import { cn } from "cn";

/** Top right: sign in, or once signed in, the way to one's messages. */
export function AccountLink({ className }: { className?: string }) {
  const name = useSignedIn();
  const t = useTranslations("nav");
  const current = usePathname().startsWith("/connect");
  return (
    <Link
      href="/connect"
      aria-current={current ? "page" : undefined}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 whitespace-nowrap sm:px-4 text-sm font-medium outline-none transition-transform duration-100 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98]",
        name
          ? "border border-foreground/30 hover:bg-muted"
          : "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]",
        className,
      )}
    >
      {name ? (
        <>
          <MessageCircle className="size-4" aria-hidden />
          <span className="max-w-32 truncate">{name}</span>
          <span className="sr-only">{t("connect")}</span>
        </>
      ) : (
        t("signIn")
      )}
    </Link>
  );
}
