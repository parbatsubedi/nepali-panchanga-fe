import { Suspense } from "react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Loading } from "@/components/loading";
import { Pager } from "@/components/pager";
import { getSait } from "@/lib/api/client";
import { localDigits } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("sait"))("title") };
}

export default function SaitPage(props: PageProps<"/[lang]/account/days">) {
  return (
    <div className="mx-auto flex max-w-[65ch] flex-col gap-6">
      <Suspense fallback={<Loading />}>
        <Sait searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function Sait({ searchParams }: Pick<PageProps<"/[lang]/account/days">, "searchParams">) {
  const asked = (await searchParams).year;
  const lang = await getLocale();
  const t = await getTranslations("sait");
  // Without a year the API gives the running one.
  const data = await getSait(lang, typeof asked === "string" && /^\d{4}$/.test(asked) ? asked : "");
  if (!data) throw new Error("No list for this year");
  const en = lang === "en";
  return (
    <>
      <Pager
        title={t("title")}
        sub={localDigits(data.year, lang)}
        previous={{ label: t("previousYear"), href: `/account/days?year=${data.year - 1}` }}
        next={{ label: t("nextYear"), href: `/account/days?year=${data.year + 1}` }}
      />
      <p className="np-muted">{t("note")}</p>
      <ul className="divide-y border-y">
        {data.occasions.map((occasion) => (
          <li key={occasion.id}>
            <details>
              <summary className="flex min-h-13 cursor-pointer items-center justify-between gap-4 transition-colors duration-150 ease-out hover:bg-muted/40">
                <span>{en ? occasion.name : occasion.name_ne}</span>
                <span className="text-xs tabular-nums text-muted-foreground">{t("agreement", { percent: localDigits(occasion.agreement, lang) })}</span>
              </summary>
              <dl className="np-facts mb-4">
                {occasion.months.map((month) => (
                  <div key={month.month}>
                    <dt>{en ? month.name : month.name_ne}</dt>
                    <dd className="tabular-nums">
                      {month.days.map((day) => localDigits(day, lang)).join(", ") || "—"}
                      {month.published && (
                        <span className="block text-muted-foreground">
                          {t("published")}: {month.published.map((day) => localDigits(day, lang)).join(", ")}
                        </span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          </li>
        ))}
      </ul>
    </>
  );
}
