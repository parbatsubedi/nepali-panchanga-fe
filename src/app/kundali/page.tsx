import type { Metadata } from "next";
import { Suspense } from "react";
import { KundaliForm } from "@/components/kundali-form";
import { Loading } from "@/components/loading";
import { selected } from "@/lib/selected";

export const metadata: Metadata = { title: "कुण्डली" };

export default function KundaliPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-heading text-4xl tracking-[-0.025em]">कुण्डली</h1>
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
