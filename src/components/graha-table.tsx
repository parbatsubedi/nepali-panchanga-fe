import { useTranslations } from "next-intl";
import type { Graha } from "@/lib/api/types";
import { degreesMinutes } from "@/lib/format";

/** `houses` adds the house of each graha, as a birth chart needs. */
export function GrahaTable({ grahas, houses }: { grahas: (Graha & { house?: number })[]; houses?: boolean }) {
  const t = useTranslations("graha");
  const heads = [t("graha"), t("rashi"), t("degree"), ...(houses ? [t("house")] : []), t("nakshatra")];
  return (
    <table className="np-table">
      <thead>
        <tr>
          {heads.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {grahas.map((g) => (
          <tr key={g.id}>
            <th scope="row">
              {g.name}
              {g.retrograde && <small> ({t("retrograde")})</small>}
            </th>
            <td>{g.rashi.name}</td>
            <td className="np-mono">{degreesMinutes(g.degree_in_rashi)}</td>
            {houses && <td className="tabular-nums">{g.house}</td>}
            <td>
              {g.nakshatra.name} {g.pada}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
