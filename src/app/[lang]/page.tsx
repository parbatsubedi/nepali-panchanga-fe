import { Suspense } from "react";
import { ArrowLeftRight } from "lucide-react";
import { connection } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";
import { DailyTimings } from "@/features/calendar/daily-timings";
import { DayPanel } from "@/features/calendar/day-panel";
import { FestivalList } from "@/features/calendar/festival-list";
import { Loading } from "@/components/loading";
import { MonthView } from "@/features/calendar/month-view";
import { Link } from "@/i18n/navigation";
import { getMonth, getToday, getYear } from "@/lib/api/client";
import { selected } from "@/lib/selected";

export default function Home() {
  return (
    <Suspense fallback={<Loading />}>
      <CurrentMonth />
    </Suspense>
  );
}

async function CurrentMonth() {
  await connection();
  const { query } = await selected();
  const lang = await getLocale();
  const t = await getTranslations("calendar");
  const today = await getToday(lang, query);
  const month = today && (await getMonth(lang, String(today.bs.year), String(today.bs.month), query));
  if (!today || !month) throw new Error("Today is outside the calendar");
  const year = await getYear(lang, String(today.bs.year));
  const upcoming = year?.festivals.filter((f) => f.ad > today.ad).slice(0, 4) ?? [];
  return (
    <div className="np-split">
      <div className="np-split-lead">
        <DayPanel day={today} label={t("today")} open />
      </div>
      <div className="np-split-main">
        <MonthView month={month} todayAd={today.ad} />
      </div>
      <div className="np-split-side">
        <DailyTimings day={today} />
        <Link href="/converter" className="np-btn np-btn--outline np-btn--md mt-4">
          <ArrowLeftRight className="size-4" aria-hidden />
          {(await getTranslations("converter"))("title")}
        </Link>
        {upcoming.length > 0 && (
          <section>
            <h2 className="np-h2">{t("upcoming")}</h2>
            <FestivalList festivals={upcoming} compact />
          </section>
        )}
      </div>
    </div>
  );
}
