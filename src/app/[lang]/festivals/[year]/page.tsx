import { Suspense } from "react";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Loading } from "@/components/loading";
import { StatusNote } from "@/components/status-note";
import { getYear } from "@/lib/api/client";
import { localDigits } from "@/lib/format";

export default function FestivalsPage(props: PageProps<"/[lang]/festivals/[year]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Festivals params={props.params} />
    </Suspense>
  );
}

async function Festivals({ params }: Pick<PageProps<"/[lang]/festivals/[year]">, "params">) {
  const { year } = await params;
  const lang = await getLocale();
  const t = await getTranslations("festivals");
  const monthName = await getTranslations("bsMonths");
  const data = await getYear(lang, year);
  if (!data) notFound();
  const arrow = buttonVariants({ variant: "outline", size: "icon", className: "size-11" });
  const months = new Map<number, typeof data.festivals>();
  for (const festival of data.festivals) {
    const month = Number(festival.date.slice(5, 7));
    months.set(month, [...(months.get(month) ?? []), festival]);
  }
  const name = (month: number) => monthName(String(month) as "1");
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <header className="flex items-end justify-between">
        <h1 className="font-heading text-4xl tracking-[-0.025em]">{t("title", { year: localDigits(data.year, lang) })}</h1>
        <div className="flex gap-1">
          <Link href={`/festivals/${data.year - 1}`} className={arrow} aria-label={t("previous")}>
            <ChevronLeft />
          </Link>
          <Link href={`/festivals/${data.year + 1}`} className={arrow} aria-label={t("next")}>
            <ChevronRight />
          </Link>
        </div>
      </header>
      <StatusNote status={data.calendar_status} />
      <p className="text-sm text-muted-foreground">{t("note")}</p>
      <nav aria-label={t("months")} className="flex gap-x-1 overflow-x-auto border-y whitespace-nowrap">
        {[...months.keys()].map((month) => (
          <a
            key={month}
            href={`#month-${month}`}
            className="grid min-h-11 shrink-0 place-items-center px-3 text-sm text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
          >
            {name(month)}
          </a>
        ))}
      </nav>
      {[...months].map(([month, festivals]) => (
        <section key={month} id={`month-${month}`} className="grid scroll-mt-4 gap-x-8 border-t-2 border-foreground pt-2 md:grid-cols-12">
          <h2 className="font-heading self-start text-3xl tracking-[-0.025em] md:sticky md:top-4 md:col-span-3">
            {name(month)}
          </h2>
          <ol className="divide-y md:col-span-9">
            {festivals.map((f) => (
              <li key={`${f.date}-${f.id}`}>
                <Link
                  href={`/day/${f.date}`}
                  className="grid min-h-14 grid-cols-[3rem_1fr_auto] items-center gap-4 px-1 transition-colors duration-150 ease-out hover:bg-muted/60"
                >
                  <span className="font-heading text-right text-3xl leading-none text-primary tabular-nums">
                    {localDigits(Number(f.date.slice(8)), lang)}
                  </span>
                  <span>{f.name}</span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">{f.ad}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
