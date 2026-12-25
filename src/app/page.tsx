import { Suspense } from "react";
import { connection } from "next/server";
import { DaySummary } from "@/components/day-summary";
import { Loading } from "@/components/loading";
import { MonthView } from "@/components/month-view";
import { getMonth, getToday } from "@/lib/api/client";
import { selectedCity } from "@/lib/selected-city";

export default function Home() {
  return (
    <Suspense fallback={<Loading />}>
      <CurrentMonth />
    </Suspense>
  );
}

async function CurrentMonth() {
  await connection();
  const city = await selectedCity();
  const today = await getToday(city.id);
  const month = today && (await getMonth(String(today.bs.year), String(today.bs.month), city.id));
  if (!today || !month) throw new Error("Today is outside the calendar");
  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-8">
          <DaySummary day={today} label="आज" />
        </div>
      </aside>
      <div className="lg:col-span-8">
        <MonthView month={month} todayAd={today.ad} />
      </div>
    </div>
  );
}
