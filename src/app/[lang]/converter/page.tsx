import { Suspense } from "react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loading } from "@/components/loading";
import { convert } from "@/lib/api/client";
import { localDigits } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("converter"))("title") };
}

export default async function ConverterPage(props: PageProps<"/[lang]/converter">) {
  const t = await getTranslations("converter");
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <h1 className="font-heading text-4xl tracking-[-0.025em]">{t("title")}</h1>
      <Suspense fallback={<Loading />}>
        <Converter searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim();

async function Converter({ searchParams }: Pick<PageProps<"/[lang]/converter">, "searchParams">) {
  const query = await searchParams;
  const ad = first(query.ad);
  const bs = first(query.bs);
  const input = bs ? (["bs", bs] as const) : ad ? (["ad", ad] as const) : null;
  const lang = await getLocale();
  const [t, w] = await Promise.all([getTranslations("converter"), getTranslations("weekdays")]);
  const result = input && (await convert(lang, input[0], input[1]));

  return (
    <div className="space-y-8">
      {/* Plain GET forms: they work without JavaScript and give shareable links. */}
      <div className="grid gap-8 md:grid-cols-2">
      <form action={`/${lang}/converter`} className="space-y-2 border-t-2 border-foreground pt-3">
        <h2 className="font-heading text-2xl tracking-[-0.025em]">{t("fromBs")}</h2>
        <label className="block space-y-1.5 text-sm">
          <span>{t("bs")}</span>
          <Input className="h-11" name="bs" defaultValue={bs} placeholder="2083-01-01" pattern="\d{4}-\d{2}-\d{2}" required />
        </label>
        <Button type="submit" className="h-11 w-full">{t("toAd")}</Button>
      </form>
      <form action={`/${lang}/converter`} className="space-y-2 border-t-2 border-foreground pt-3">
        <h2 className="font-heading text-2xl tracking-[-0.025em]">{t("fromAd")}</h2>
        <label className="block space-y-1.5 text-sm">
          <span>{t("ad")}</span>
          <Input className="h-11" name="ad" type="date" defaultValue={ad} required />
        </label>
        <Button type="submit" className="h-11 w-full">{t("toBs")}</Button>
      </form>
      </div>
      <div aria-live="polite">
        {input && !result && <p className="text-primary">{t("invalid")}</p>}
        {result && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-y-4 border-double border-foreground/40 py-6">
            <p className="font-heading text-8xl leading-none text-primary">{localDigits(result.bs.day, lang)}</p>
            <div className="space-y-1">
              <p className="font-heading text-3xl tracking-[-0.025em]">
                {result.bs.month_name} {localDigits(result.bs.year, lang)}, {w(String(result.weekday))}
              </p>
              <p className="font-mono text-sm tabular-nums">{result.ad}</p>
              <Link href={`/day/${result.bs.date}`} className="inline-block py-1 text-sm underline underline-offset-4">
                {t("dayLink")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
