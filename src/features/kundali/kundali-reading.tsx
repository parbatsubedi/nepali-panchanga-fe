import { useLocale, useTranslations } from "next-intl";
import { FactList } from "@/components/fact-list";
import type { Reading } from "@/lib/api/types";
import { localDigits } from "@/lib/format";

/** Favourable things, the running dasha, each subject's strength and the doshas. */
export function PhalaView({ reading }: { reading: Reading }) {
  const t = useTranslations("kundali");
  const labels = [
    ["numbers", t("number")],
    ["colours", t("colour")],
    ["gems", t("gem")],
    ["days", t("dayName")],
  ] as const;
  return (
    <section className="flex max-w-[65ch] flex-col gap-4">
      <p className="np-muted">{reading.note}</p>
      {(["shubha", "ashubha"] as const).map((side) => (
        <div key={side}>
          <h2 className="np-h2">{t(side)}</h2>
          <FactList items={labels.map(([key, label]) => [label, reading[side][key]] as const)} />
        </div>
      ))}
      {reading.dasha.map((period, i) => (
        <div key={i}>
          <h2 className="np-h2">{t(i === 0 ? "runningDasha" : "runningSubDasha", { name: period.name.name })}</h2>
          <p>{period.text}</p>
        </div>
      ))}
      {reading.mahadashas && (
        <details>
          <summary className="cursor-pointer np-h2">{t("dashaPhala")}</summary>
          <FactList items={reading.mahadashas.map((period) => [period.name.name, period.text] as const)} />
        </details>
      )}
      <div>
        <h2 className="np-h2">{t("byTopic")}</h2>
        <FactList items={reading.topics.map((topic) => [topic.name, topic.rating] as const)} />
      </div>
      {reading.ghat && (
        <div>
          <h2 className="np-h2">{t("ghatChakra")}</h2>
          <FactList items={reading.ghat.map((entry) => [entry.label, entry.value] as const)} />
        </div>
      )}
      <div>
        <h2 className="np-h2">{t("doshas")}</h2>
        <ul className="divide-y">
          {reading.doshas.map((dosha) => (
            <li key={dosha.id} className="py-3">
              <p className="flex justify-between gap-4">
                <b>{dosha.name}</b>
                <span>{dosha.status}</span>
              </p>
              <p className="np-muted">{dosha.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The questions by subject, each opening on its answer. */
export function PrashnaView({ reading }: { reading: Reading }) {
  return (
    <section className="max-w-[65ch]">
      <p className="np-muted">{reading.note}</p>
      {reading.topics.map((topic) => (
        <details key={topic.house} className="border-b py-3">
          <summary className="cursor-pointer font-medium">{topic.name}</summary>
          {topic.answers.map((answer) => (
            <details key={answer.question} className="py-2 pl-4">
              <summary className="cursor-pointer">{answer.question}</summary>
              <p className="pt-2">{answer.answer}</p>
            </details>
          ))}
        </details>
      ))}
    </section>
  );
}

/** Where each graha stands today, counted from the birth moon. */
export function GocharView({ reading }: { reading: Reading }) {
  const t = useTranslations("kundali");
  const lang = useLocale();
  return (
    <section aria-label={t("tabGochar")}>
      <FactList
        items={reading.gochar.map(
          (g) => [g.name.name, `${g.rashi.name} · ${localDigits(g.house, lang)} · ${g.status}`] as const,
        )}
      />
    </section>
  );
}
