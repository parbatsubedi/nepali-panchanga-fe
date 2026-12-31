import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AccountSection } from "@/features/account/account-section";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("account"))("title") };
}

export default async function AccountPage() {
  const t = await getTranslations("account");
  return (
    <div className="mx-auto flex max-w-[65ch] flex-col gap-6">
      <h1 className="np-h1">{t("title")}</h1>
      <AccountSection />
    </div>
  );
}
