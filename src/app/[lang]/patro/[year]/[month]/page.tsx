import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getLocale } from "next-intl/server";
import { Loading } from "@/components/loading";
import { MonthView } from "@/features/calendar/month-view";
import { getMonth, getToday } from "@/lib/api/client";
import { selected } from "@/lib/selected";

export default function MonthPage(props: PageProps<"/[lang]/patro/[year]/[month]">) {
  return (
    <Suspense fallback={<Loading />}>
      <MonthContent params={props.params} />
    </Suspense>
  );
}

async function MonthContent({ params }: Pick<PageProps<"/[lang]/patro/[year]/[month]">, "params">) {
  const { year, month } = await params;
  const { query } = await selected();
  const lang = await getLocale();
  const data = await getMonth(lang, year, month, query);
  if (!data) notFound();
  await connection();
  const today = await getToday(lang, query);
  return <MonthView month={data} todayAd={today?.ad} away />;
}
