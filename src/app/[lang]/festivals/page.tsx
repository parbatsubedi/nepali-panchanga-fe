import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { getLocale } from "next-intl/server";
import { Loading } from "@/components/loading";
import { getToday } from "@/lib/api/client";

export default function FestivalsIndex() {
  return (
    <Suspense fallback={<Loading />}>
      <CurrentYear />
    </Suspense>
  );
}

async function CurrentYear(): Promise<never> {
  await connection();
  const lang = await getLocale();
  const today = await getToday(lang);
  if (!today) throw new Error("Today is outside the calendar");
  redirect(`/${lang}/festivals/${today.bs.year}`);
}
