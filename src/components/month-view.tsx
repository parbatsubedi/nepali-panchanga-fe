import { Link } from "@/i18n/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Month } from "@/lib/api/types";
import { adjacentMonth, localDigits } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { MonthGrid } from "./month-grid";
import { StatusNote } from "./status-note";

export function MonthView({ month, todayAd }: { month: Month; todayAd?: string }) {
  const lang = useLocale();
  const t = useTranslations("calendar");
  const arrow = buttonVariants({ variant: "outline", size: "icon", className: "size-11" });
  const href = (step: 1 | -1) => {
    const next = adjacentMonth(month.year, month.month, step);
    return `/patro/${next.year}/${next.month}`;
  };
  return (
    <section className="space-y-4" aria-label={t("month")}>
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-5xl tracking-[-0.025em]">
            {month.name} {localDigits(month.year, lang)}
          </h1>
          <p className="font-mono text-xs text-muted-foreground tabular-nums">
            {month.start_ad} – {month.end_ad}
          </p>
        </div>
        <div className="flex gap-1">
          <Link href={href(-1)} className={arrow} aria-label={t("previousMonth")}>
            <ChevronLeft />
          </Link>
          <Link href={href(1)} className={arrow} aria-label={t("nextMonth")}>
            <ChevronRight />
          </Link>
        </div>
      </header>
      <StatusNote status={month.calendar_status} />
      <MonthGrid month={month} todayAd={todayAd} />
    </section>
  );
}
