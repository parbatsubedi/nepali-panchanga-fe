import { useTranslations } from "next-intl";
import type { Day } from "@/lib/api/types";
import { clock } from "@/lib/format";
import { FactList } from "@/components/fact-list";

/** Rahu Kaal and Abhijit, and with `choghadiya` the sixteen parts of day and night. The API gives every time. */
export function DailyTimings({ day, choghadiya }: { day: Day; choghadiya?: boolean }) {
  const t = useTranslations("timings");
  const { timings, date } = day.panchanga;
  const span = ({ start, end }: { start: string; end: string }) => {
    const mark = (at: string) => (at.startsWith(date) ? clock(at) : `${clock(at)} (${t("nextDay")})`);
    return `${mark(start)} – ${mark(end)}`;
  };
  return (
    <>
      <section>
        <h2 className="np-h2">{t("title")}</h2>
        <FactList
          items={[
            [t("rahuKaal"), span(timings.rahu_kaal)],
            [timings.abhijit.avoided ? t("abhijitAvoided") : t("abhijit"), span(timings.abhijit)],
          ]}
        />
      </section>
      {choghadiya && (
        <div className="np-pair">
          {(["day", "night"] as const).map((half) => (
            <section key={half}>
              <h2 className="np-h2">{t(half)}</h2>
              {/* The same name comes twice, so the list is keyed by its time too. */}
              <dl className="np-facts">
                {timings.choghadiya[half].map((part) => (
                  <div key={part.start}>
                    <dt>
                      {part.name} · {t(part.quality)}
                    </dt>
                    <dd className="tabular-nums">{span(part)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <p className="np-muted">{t("note")}</p>
        </div>
      )}
    </>
  );
}
