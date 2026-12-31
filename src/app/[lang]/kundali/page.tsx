import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { KundaliForm } from "@/features/kundali/kundali-form";
import { Loading } from "@/components/loading";
import { placeState } from "@/lib/place-state";
import { selected } from "@/lib/selected";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("kundali"))("title") };
}

export default async function KundaliPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Form />
    </Suspense>
  );
}

async function Form() {
  const { path } = await selected();
  return <KundaliForm initial={await placeState(await getLocale(), path)} />;
}
