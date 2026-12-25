import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Loading } from "@/components/loading";
import { MonthView } from "@/components/month-view";
import { getMonth, getToday } from "@/lib/api/client";
import { selectedCity } from "@/lib/selected-city";

export default function MonthPage(props: PageProps<"/patro/[year]/[month]">) {
  return (
    <Suspense fallback={<Loading />}>
      <MonthContent params={props.params} />
    </Suspense>
  );
}

async function MonthContent({ params }: Pick<PageProps<"/patro/[year]/[month]">, "params">) {
  const { year, month } = await params;
  const city = await selectedCity();
  const data = await getMonth(year, month, city.id);
  if (!data) notFound();
  await connection();
  const today = await getToday(city.id);
  return <MonthView month={data} todayAd={today?.ad} />;
}
