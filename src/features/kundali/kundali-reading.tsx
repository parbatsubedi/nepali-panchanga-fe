import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { FactList } from "@/components/fact-list";
import type { Reading } from "@/lib/api/types";
import { localDigits } from "@/lib/format";
import { AnswerView } from "./answer-view";

/** Favourable things, each subject's strength, the ghat chakra and the doshas. */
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
      <div>
        <h2 className="np-h2">{t("byTopic")}</h2>
        {/* A subject with no one house to rate, such as the grahas, is not listed. */}
        <FactList items={reading.topics.filter((topic) => topic.rating).map((topic) => [topic.name, topic.rating] as const)} />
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

/** The questions: first what they come to, then one subject at a time. */
export function PrashnaView({ reading }: { reading: Reading }) {
  const lang = useLocale();
  const { overview, topics } = reading;
  // The subject chosen; null shows the summary, which an older server does not send.
  const [chosen, setChosen] = useState<number | null>(overview ? null : 0);
  const topic = topics[chosen ?? 0];
  return (
    <section className="flex max-w-[65ch] flex-col gap-4">
      <p className="np-muted">{reading.note}</p>
      <div role="group" aria-label={overview?.choose} className="np-seg flex-wrap self-start">
        {overview && (
          <button type="button" aria-pressed={chosen === null} onClick={() => setChosen(null)}>
            {overview.label}
          </button>
        )}
        {topics.map((topic, i) => (
          <button key={topic.name} type="button" aria-pressed={chosen === i} onClick={() => setChosen(i)}>
            {topic.house > 0 && `${localDigits(topic.house, lang)}. `}
            {topic.name} <span className="tabular-nums">({localDigits(topic.answers.length, lang)})</span>
          </button>
        ))}
      </div>
      {chosen === null && overview ? (
        <div>
          <h2 className="np-h2">{overview.title}</h2>
          <p className="np-muted">{overview.counts.join(" · ")}</p>
          <dl className="divide-y">
            {overview.parts.map((part) => (
              <div key={part.title} className="py-3">
                <dt className="np-muted">{part.title}</dt>
                <dd>{part.text}</dd>
              </div>
            ))}
          </dl>
          <p className="np-muted">{overview.choose}</p>
        </div>
      ) : (
        <div>
          {topic.about && (
            <div className="border-b pb-3">
              <h2 className="np-h2">{topic.title}</h2>
              <p className="np-muted">
                {topic.name} · {topic.rating}
              </p>
              {topic.about.map((part) => (
                <div key={part.title} className="pt-3">
                  <h3 className="np-muted">{part.title}</h3>
                  <p className="whitespace-pre-line">{part.text}</p>
                </div>
              ))}
            </div>
          )}
          {topic.answers.map((answer) => (
            <details key={`${chosen} ${answer.question}`} className="border-b py-3">
              <summary className="cursor-pointer">{answer.question}</summary>
              <AnswerView answer={answer} />
            </details>
          ))}
        </div>
      )}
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
