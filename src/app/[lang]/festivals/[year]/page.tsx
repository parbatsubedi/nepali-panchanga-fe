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
  const data = await getYear(lang, year);
  if (!data) notFound();
  const arrow = buttonVariants({ variant: "ghost", size: "icon" });
  return (
    <div className="mx-auto max-w-3xl space-y-4">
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
      <ol className="divide-y border-y">
        {data.festivals.map((f) => (
          <li key={`${f.date}-${f.id}`}>
            <Link
              href={`/day/${f.date}`}
              className="grid grid-cols-[1fr_auto] gap-4 px-1 py-2.5 transition-colors duration-150 ease-out hover:bg-muted/60"
            >
              <span>{f.name}</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {f.date} · {f.ad}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
