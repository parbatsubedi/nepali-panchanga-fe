import { useTranslations } from "next-intl";

export function Loading() {
  const t = useTranslations("app");
  return (
    <div role="status" className="space-y-3 py-4">
      <span className="sr-only">{t("loading")}</span>
      <div className="h-10 w-56 animate-pulse rounded-md bg-muted" />
      <div className="h-96 animate-pulse rounded-md bg-muted/60" />
    </div>
  );
}
