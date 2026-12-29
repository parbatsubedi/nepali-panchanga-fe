import { Link } from "@/i18n/navigation";

import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("calendar");
  return (
    <div className="space-y-3 py-16">
      <h1 className="font-heading text-3xl">{t("notFoundTitle")}</h1>
      <p className="text-muted-foreground">{t("notFoundText")}</p>
      <Link href="/" className="underline underline-offset-4">
        {t("todayLink")}
      </Link>
    </div>
  );
}
