import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Month } from "@/lib/api/types";
import { adjacentMonth, localDigits } from "@/lib/format";
import { MonthGrid } from "./month-grid";
import { Pager } from "./pager";
import { StatusNote } from "@/components/status-note";

/** `away` offers the way back to today from another month. */
export function MonthView({ month, todayAd, away }: { month: Month; todayAd?: string; away?: boolean }) {
  const lang = useLocale();
  const t = useTranslations("calendar");
  const href = (step: 1 | -1) => {
    const next = adjacentMonth(month.year, month.month, step);
    return `/patro/${next.year}/${next.month}`;
  };
  return (
    <section className="flex flex-col gap-6" aria-label={t("month")}>
      <Pager
        title={`${month.name} ${localDigits(month.year, lang)}`}
        sub={`${month.start_ad} – ${month.end_ad}`}
        previous={{ label: t("previousMonth"), href: href(-1) }}
        next={{ label: t("nextMonth"), href: href(1) }}
      >
        {away && (
          <Link href="/" className="np-btn np-btn--outline np-btn--md">
            {t("today")}
          </Link>
        )}
      </Pager>
      <MonthGrid month={month} todayAd={todayAd} />
      <StatusNote status={month.calendar_status} />
    </section>
  );
}
