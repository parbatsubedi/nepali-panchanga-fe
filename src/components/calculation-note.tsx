import { useTranslations } from "next-intl";
import { chooseMethod } from "@/lib/choose";
import { methods } from "@/lib/choices";
import { ChoiceSelect } from "./choice-select";
import type { Calculation } from "@/lib/api/types";
import type { MethodId } from "@/lib/choices";

/** Which method produced which value. */
export function CalculationNote({
  calculation,
  city,
  method,
}: {
  calculation: Calculation;
  city: string;
  method: MethodId;
}) {
  const t = useTranslations("calculation");
  const app = useTranslations("app");
  const how = useTranslations("methods");
  const drik = method === "drik";
  const elements = drik
    ? [[t("drikElements"), t("modern")]]
    : [
        [t("suryaNames"), t("suryaBija")],
        [t("tithiTimes"), t("modern")],
        [t("otherTimes"), t("surya")],
      ];
  const rows = [...elements, [t("riseSet"), t("modernAt", { city })], [t("festivalDays"), t("kathmandu")]];
  return (
    <section aria-labelledby="calculation-note" className="text-sm">
      <h2 id="calculation-note" className="mb-2 text-muted-foreground">
        {t("title")}
      </h2>
      {/* Rarely changed, so it sits with the explanation and not in the navigation. */}
      <p className="mb-2 flex items-center gap-2 text-muted-foreground">
        {app("method")}
        <ChoiceSelect
          label={app("method")}
          value={method}
          options={methods.map(({ id }) => ({ id, name: how(id) }))}
          choose={chooseMethod}
        />
      </p>
      <dl className="divide-y border-t-2 border-b border-t-foreground">
        {rows.map(([term, how]) => (
          <div key={term} className="grid gap-x-4 py-2 sm:grid-cols-2">
            <dt>{term}</dt>
            <dd className="text-muted-foreground">{how}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 max-w-[65ch] text-muted-foreground">
        {!drik && `${t("mixed")} `}
        {t("unchecked")}
      </p>
      <p className="mt-2 font-mono text-xs break-words text-muted-foreground tabular-nums">
        {t("versions", { engine: calculation.engine_version, profile: calculation.profile, rules: calculation.calendar_rule_version, festivals: calculation.festival_rules_version })}
      </p>
    </section>
  );
}
