import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { FestivalList } from "@/features/calendar/festival-list";
import { Loading } from "@/components/loading";
import { Pager } from "@/features/calendar/pager";
import { StatusNote } from "@/components/status-note";
import { Link } from "@/i18n/navigation";
import { getToday, getYear } from "@/lib/api/client";
import { localDigits } from "@/lib/format";

export default function FestivalsPage(props: PageProps<"/[lang]/festivals/[year]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Festivals params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Festivals({ params, searchParams }: Pick<PageProps<"/[lang]/festivals/[year]">, "params" | "searchParams">) {
  const { year } = await params;
  const all = (await searchParams).view === "all";
  const lang = await getLocale();
  const t = await getTranslations("festivals");
  const data = await getYear(lang, year);
  if (!data) notFound();
  const today = await getToday(lang);
  // Only the running year has something to leave out.
  const current = today?.bs.year === data.year;
  const list = current && !all ? data.festivals.filter((f) => f.ad >= today.ad) : data.festivals;
  const views = [
    [t("upcoming"), `/festivals/${data.year}`, !all],
    [t("wholeYear"), `/festivals/${data.year}?view=all`, all],
  ] as const;
  return (
    <div className="mx-auto flex max-w-[clamp(820px,55cqw,1200px)] flex-col gap-6">
      <Pager
        title={t("title", { year: localDigits(data.year, lang) })}
        sub={data.months?.length ? `${data.months[0].start_ad} – ${data.months.at(-1)?.end_ad}` : undefined}
        previous={{ label: t("previous"), href: `/festivals/${data.year - 1}` }}
        next={{ label: t("next"), href: `/festivals/${data.year + 1}` }}
      />
      <StatusNote status={data.calendar_status} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {current && (
          <nav aria-label={t("which")} className="np-seg">
            {views.map(([name, href, on]) => (
              <Link key={href} href={href} aria-current={on ? "true" : undefined}>
                {name}
              </Link>
            ))}
          </nav>
        )}
        <p className="np-muted">{t("note")}</p>
      </div>
      <FestivalList festivals={list} todayAd={today?.ad} />
    </div>
  );
}
