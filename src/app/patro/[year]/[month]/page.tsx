import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Loading } from "@/components/loading";
import { MonthView } from "@/components/month-view";
import { getMonth, getToday } from "@/lib/api/client";
import { selected } from "@/lib/selected";

export default function MonthPage(props: PageProps<"/patro/[year]/[month]">) {
  return (
    <Suspense fallback={<Loading />}>
      <MonthContent params={props.params} />
    </Suspense>
  );
}

async function MonthContent({ params }: Pick<PageProps<"/patro/[year]/[month]">, "params">) {
  const { year, month } = await params;
  const { query } = await selected();
  const data = await getMonth(year, month, query);
  if (!data) notFound();
  await connection();
  const today = await getToday(query);
  return <MonthView month={data} todayAd={today?.ad} />;
}
