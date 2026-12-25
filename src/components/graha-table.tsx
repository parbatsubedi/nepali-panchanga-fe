import type { Graha } from "@/lib/api/types";
import { degreesMinutes } from "@/lib/format";

export function GrahaTable({ grahas }: { grahas: Graha[] }) {
  return (
    <section aria-labelledby="graha">
      <h2 id="graha" className="font-heading mb-3 text-2xl tracking-[-0.025em]">
        ग्रह स्थिति
      </h2>
      <table className="w-full text-sm">
        <thead className="border-b text-left text-muted-foreground">
          <tr>
            {["ग्रह", "राशि", "अंश", "नक्षत्र"].map((h) => (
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
                {g.name_ne}
                {g.retrograde && <span className="text-muted-foreground"> (वक्री)</span>}
              </th>
              <td>{g.rashi.name_ne}</td>
              <td className="font-mono tabular-nums">{degreesMinutes(g.degree_in_rashi)}</td>
              <td>
                {g.nakshatra.name_ne} {g.pada}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-sm text-muted-foreground">सूर्योदयमा, आधुनिक गणना। मंगलदेखि शनिसम्मका ग्रह अझै छैनन्।</p>
    </section>
  );
}
