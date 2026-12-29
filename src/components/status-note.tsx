import { Info, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { CalendarStatus } from "@/lib/api/types";

/** How far the values beside it can be trusted. Settled months need no note. */
export function StatusNote({ status }: { status: CalendarStatus }) {
  const t = useTranslations("calendar");
  if (status !== "provisional" && status !== "disputed") return null;
  const Mark = status === "disputed" ? TriangleAlert : Info;
  return (
    <p role="note" className={`np-note np-note--${status}`}>
      <Mark className="np-icon size-[18px]" aria-hidden />
      <span>{t(status)}</span>
    </p>
  );
}
