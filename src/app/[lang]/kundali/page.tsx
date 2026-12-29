import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { KundaliForm } from "@/components/kundali-form";
import { Loading } from "@/components/loading";
import { selected } from "@/lib/selected";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("nav"))("kundali") };
}

export default async function KundaliPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Form />
    </Suspense>
  );
}

async function Form() {
  const { city } = await selected();
  return <KundaliForm city={city.id} />;
}
