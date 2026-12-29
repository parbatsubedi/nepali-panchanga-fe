import { useTranslations } from "next-intl";
import type { Graha } from "@/lib/api/types";
import { degreesMinutes } from "@/lib/format";

export function GrahaTable({ grahas }: { grahas: Graha[] }) {
  const t = useTranslations("graha");
  return (
    <section aria-labelledby="graha">
      <h2 id="graha" className="section-title">
        {t("title")}
      </h2>
      <table className="w-full text-sm">
        <thead className="border-b text-left text-muted-foreground">
          <tr>
            {[t("graha"), t("rashi"), t("degree"), t("nakshatra")].map((h) => (
              <th key={h} scope="col" className="py-2 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y border-b">
          {grahas.map((g) => (
            <tr key={g.id}>
              <th scope="row" className="py-2 text-left font-normal">
                {g.name}
                {g.retrograde && <span className="text-muted-foreground"> ({t("retrograde")})</span>}
              </th>
              <td>{g.rashi.name}</td>
              <td className="font-mono tabular-nums">{degreesMinutes(g.degree_in_rashi)}</td>
              <td>
                {g.nakshatra.name} {g.pada}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-sm text-muted-foreground">{t("note")}</p>
    </section>
  );
}
