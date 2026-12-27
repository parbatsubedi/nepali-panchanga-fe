import { getOfficialDay } from "@/lib/api/client";
import { officialFields, shown } from "@/lib/official-fields";

/** The verified values of the official panchanga, when this date has them. */
export async function OfficialDayTable({ date }: { date: string }) {
  const day = await getOfficialDay(date);
  if (!day) return null;
  return (
    <section>
      <h2 className="font-heading mb-3 text-2xl tracking-tight">आधिकारिक पञ्चाङ्ग</h2>
      <dl className="grid divide-y border-y text-sm sm:grid-cols-2 sm:gap-x-8">
        {officialFields
          .filter(([field]) => field !== "gate")
          .map(([field, label]) => (
            <div key={field} className="flex justify-between gap-3 py-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-mono tabular-nums">{shown(day.values[field] ?? "")}</dd>
            </div>
          ))}
      </dl>
      <p className="mt-2 text-xs text-muted-foreground">काठमाडौँका लागि, अपलोड गरिएको पञ्चाङ्गबाट जाँचेर स्वीकृत।</p>
    </section>
  );
}
