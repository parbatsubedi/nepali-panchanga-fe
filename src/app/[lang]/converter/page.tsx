import { Suspense } from "react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Loading } from "@/components/loading";
import { MoonPhase } from "@/components/moon-phase";
import { convert, getDay } from "@/lib/api/client";
import { localDigits, tithiName } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("converter"))("title") };
}

export default async function ConverterPage(props: PageProps<"/[lang]/converter">) {
  const t = await getTranslations("converter");
  return (
    <div className="mx-auto flex max-w-[980px] flex-col gap-6">
      <h1 className="np-h1">{t("title")}</h1>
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
  const from = input?.[0] ?? (first(query.from) === "ad" ? "ad" : "bs");
  const lang = await getLocale();
  const [t, w] = await Promise.all([getTranslations("converter"), getTranslations("weekdays")]);
  const result = input && (await convert(lang, input[0], input[1]));
  const day = result ? await getDay(lang, result.bs.date) : null;
  const tithi = day?.panchanga.elements.tithi[0];

  return (
    <div className="flex flex-wrap items-start gap-x-10 gap-y-8">
      <div className="flex min-w-0 flex-[1_1_300px] flex-col items-start gap-[18px]">
        <nav aria-label={t("which")} className="np-seg">
          <Link href="/converter?from=bs" aria-current={from === "bs" ? "true" : undefined}>{t("fromBs")}</Link>
          <Link href="/converter?from=ad" aria-current={from === "ad" ? "true" : undefined}>{t("fromAd")}</Link>
        </nav>
        {/* A plain GET form: it works without JavaScript and gives a shareable link. */}
        <form key={from} action={`/${lang}/converter`} className="flex w-full flex-col items-start gap-[18px]">
          <div className="np-field w-full">
            <label htmlFor="date">{t(from)}</label>
            {from === "bs" ? (
              <input id="date" name="bs" defaultValue={bs} placeholder="2083-01-01" pattern="\d{4}-\d{2}-\d{2}" required />
            ) : (
              <input id="date" name="ad" type="date" defaultValue={ad} required />
            )}
          </div>
          <button className="np-btn np-btn--primary np-btn--md">{t(from === "bs" ? "toAd" : "toBs")}</button>
        </form>
      </div>
      <div aria-live="polite" className="min-w-0 flex-[2_1_420px]">
        {input && !result && (
          <p role="alert" className="np-note np-note--error">
            {t("invalid")}
          </p>
        )}
        {result && (
          <div className="flex flex-col items-start gap-4 border-t-2 border-foreground pt-4">
            <div className="flex w-full items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-heading text-[44px] leading-[1.35] font-semibold text-primary">
                  {localDigits(result.bs.day, lang)} {result.bs.month_name} {localDigits(result.bs.year, lang)}
                </p>
                <p className="font-mono text-xl tabular-nums">{result.ad}</p>
                <p className="text-muted-foreground">
                  {[w(String(result.weekday)), tithi && tithiName(tithi), ...(day?.festivals.map((f) => f.name) ?? [])]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              {tithi && <MoonPhase tithi={tithi.id} size={72} />}
            </div>
            <Link href={`/day/${result.bs.date}`} className="np-btn np-btn--outline np-btn--md">
              {t("dayLink")}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
