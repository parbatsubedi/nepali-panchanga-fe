import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { OfficialUpload } from "@/components/official-upload";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("official"))("title") };
}

export default async function OfficialPage() {
  const t = await getTranslations("official");
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-4xl tracking-[-0.025em]">{t("title")}</h1>
      <OfficialUpload />
    </div>
  );
}
