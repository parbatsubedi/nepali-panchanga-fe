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
    <div className="mx-auto max-w-xl space-y-8">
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
      <form action={`/${lang}/converter`} className="flex items-end gap-2">
        <label className="flex-1 space-y-1.5 text-sm">
          <span>{t("bs")}</span>
          <Input name="bs" defaultValue={bs} placeholder="2083-01-01" pattern="\d{4}-\d{2}-\d{2}" required />
        </label>
        <Button type="submit">{t("toAd")}</Button>
      </form>
      <form action={`/${lang}/converter`} className="flex items-end gap-2">
        <label className="flex-1 space-y-1.5 text-sm">
          <span>{t("ad")}</span>
          <Input name="ad" type="date" defaultValue={ad} required />
        </label>
        <Button type="submit">{t("toBs")}</Button>
      </form>
      <div aria-live="polite">
        {input && !result && <p className="text-primary">{t("invalid")}</p>}
        {result && (
          <div className="space-y-2 border-y py-4">
            <p className="font-heading text-3xl">
              {localDigits(result.bs.day, lang)} {result.bs.month_name} {localDigits(result.bs.year, lang)},{" "}
              {w(String(result.weekday))}
            </p>
            <p className="font-mono text-sm tabular-nums">{result.ad}</p>
            <Link href={`/day/${result.bs.date}`} className="text-sm underline underline-offset-4">
              {t("dayLink")}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
