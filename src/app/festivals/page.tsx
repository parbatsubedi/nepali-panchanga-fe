import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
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
  const today = await getToday();
  if (!today) throw new Error("Today is outside the calendar");
  redirect(`/festivals/${today.bs.year}`);
}
