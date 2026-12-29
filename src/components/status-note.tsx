import { useTranslations } from "next-intl";
import type { CalendarStatus } from "@/lib/api/types";

export function StatusNote({ status }: { status: CalendarStatus }) {
  const t = useTranslations("calendar");
  if (status !== "provisional" && status !== "disputed") return null;
  return (
    <p role="note" className="border-l-2 border-primary py-1 pl-3 text-sm text-muted-foreground">
      {t(status)}
    </p>
  );
}
