import { Suspense } from "react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { GotraList } from "@/features/account/gotra-list";
import { Loading } from "@/components/loading";
import { getGotras } from "@/lib/api/client";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("gotra"))("title") };
}

export default async function GotraPage() {
  const t = await getTranslations("gotra");
  return (
    <div className="mx-auto flex max-w-[65ch] flex-col gap-6">
      <h1 className="np-h1">{t("title")}</h1>
      <p className="np-muted">{t("note")}</p>
      <Suspense fallback={<Loading />}>
        <Gotras />
      </Suspense>
    </div>
  );
}

async function Gotras() {
  const gotras = await getGotras(await getLocale());
  if (!gotras) throw new Error("No gotra list");
  return <GotraList gotras={gotras} />;
}
