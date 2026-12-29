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
  const t = await getTranslations("nav");
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-4xl tracking-[-0.025em]">{t("kundali")}</h1>
      <Suspense fallback={<Loading />}>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  const { city } = await selected();
  return <KundaliForm city={city.id} />;
}
