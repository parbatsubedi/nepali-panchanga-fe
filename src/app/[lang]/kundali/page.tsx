import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { JyotishNav } from "@/features/jyotish/jyotish-nav";
import { KundaliForm } from "@/features/kundali/kundali-form";
import { Loading } from "@/components/loading";
import { getGotraNames } from "@/lib/api/client";
import { placeState } from "@/lib/place-state";
import { selected } from "@/lib/selected";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("kundali"))("title") };
}

export default async function KundaliPage() {
  return (
    <div className="flex flex-col gap-6">
      <JyotishNav current="chart" />
      <Suspense fallback={<Loading />}>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  const { path, method } = await selected();
  const lang = await getLocale();
  return <KundaliForm initial={await placeState(lang, path)} method={method.id} gotras={await getGotraNames(lang)} />;
}
