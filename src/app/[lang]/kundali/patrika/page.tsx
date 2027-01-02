import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Loading } from "@/components/loading";
import { PatrikaForm } from "@/features/documents/patrika-form";
import { JyotishNav } from "@/features/jyotish/jyotish-nav";
import { getGotraNames } from "@/lib/api/client";
import { placeState } from "@/lib/place-state";
import { selected } from "@/lib/selected";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("patrika"))("title") };
}

export default async function PatrikaPage() {
  const t = await getTranslations("patrika");
  return (
    <div className="mx-auto flex max-w-[65ch] flex-col gap-6">
      <JyotishNav current="patrika" />
      <h1 className="np-h1">{t("title")}</h1>
      <Suspense fallback={<Loading />}>
        <Patrika />
      </Suspense>
    </div>
  );
}

async function Patrika() {
  const { path } = await selected();
  const lang = await getLocale();
  return <PatrikaForm initial={await placeState(lang, path)} gotras={await getGotraNames(lang)} />;
}
