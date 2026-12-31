"use client";

import { useTranslations } from "next-intl";
import { Field } from "@/components/connect/fields";

/** A plain GET form: it works without JavaScript and gives a shareable link. */
export function ConverterForm({ lang, from, value, refused }: { lang: string; from: "bs" | "ad"; value?: string; refused: boolean }) {
  const t = useTranslations("converter");
  const error = refused ? t("invalid") : undefined;
  return (
    <form action={`/${lang}/converter`} className="flex w-full flex-col items-start gap-[18px]">
      <div className="w-full">
        {from === "bs" ? (
          <Field missing={t("enterDate")} label={t(from)} name="bs" defaultValue={value} placeholder="2083-01-01" pattern="\d{4}-\d{2}-\d{2}" patternError={error ?? t("invalid")} error={error} required />
        ) : (
          <Field missing={t("chooseDate")} label={t(from)} name="ad" type="date" defaultValue={value} error={error} required />
        )}
      </div>
      <button className="np-btn np-btn--primary np-btn--md">{t(from === "bs" ? "toAd" : "toBs")}</button>
    </form>
  );
}
