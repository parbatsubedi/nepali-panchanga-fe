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
  const drik = method === "drik";
  const elements = drik
    ? [["तिथि, नक्षत्र, योग, करण, राशि (नाम र समय)", "आधुनिक (दृक्) गणना"]]
    : [
        ["तिथि, नक्षत्र, योग, करण, राशिका नाम", "सूर्यसिद्धान्त (बीज संस्कार सहित)"],
        ["तिथि सुरु र अन्त्य हुने समय", "आधुनिक (दृक्) गणना"],
        ["नक्षत्र, योग, करण, राशिका समय", "सूर्यसिद्धान्त"],
      ];
  const rows = [
    ...elements,
    ["सूर्य र चन्द्रको उदय-अस्त", `आधुनिक गणना, ${city}`],
    ["चाडपर्व र महिनाका दिन", "काठमाडौंको गणना, सबै ठाउँमा एउटै"],
  ];
  return (
    <section aria-labelledby="calculation-note" className="text-sm">
      <h2 id="calculation-note" className="mb-2 text-muted-foreground">
        गणना विवरण
      </h2>
      <dl className="divide-y border-y">
        {rows.map(([term, how]) => (
          <div key={term} className="grid gap-x-4 py-2 sm:grid-cols-2">
            <dt>{term}</dt>
            <dd className="text-muted-foreground">{how}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 max-w-[65ch] text-muted-foreground">
        {!drik && "दुई विधि मिसिएकाले कुनै दिन तिथिको नाम र समय नमिल्न सक्छ। "}
        यी मान आधिकारिक पात्रोसँग रुजु गरिएका छैनन्।
      </p>
      <p className="mt-2 font-mono text-xs break-words text-muted-foreground tabular-nums">
        engine {calculation.engine_version} · {calculation.profile} · {calculation.calendar_rule_version} · festivals{" "}
        {calculation.festival_rules_version}
      </p>
    </section>
  );
}
