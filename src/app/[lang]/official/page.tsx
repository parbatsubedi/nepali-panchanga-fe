import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AdminLoader } from "@/components/admin-loader";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("admin"))("title") };
}

export default async function AdminPage() {
  const t = await getTranslations("admin");
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-4xl tracking-[-0.025em]">{t("title")}</h1>
      <AdminLoader />
    </div>
  );
}
