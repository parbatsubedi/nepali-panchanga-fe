/* eslint-disable @next/next/no-img-element -- a printed drawing, loaded at once at a fixed size */
import type { Lagna } from "@/lib/api/types";

export interface PatrikaProps {
  day: Lagna;
  span: Lagna["lagnas"][number];
  /** The lagna of the day before. */
  before?: Lagna["lagnas"][number];
  kind: "vrata" | "vivah";
  facing: "east" | "north";
  names: Record<string, string>;
  place: string;
}

/** The sentences with the names filled in, for the page and for copying. */
function patrikaWords({ day, span, before, kind, facing, names, place }: PatrikaProps) {
  const text = day.patrika;
  const values: Record<string, string> = { ...names, place, facing: text[facing] };
  const fill = (sentence: string) => sentence.replace(/\{(\w+)\}/g, (_, key: string) => values[key] || "..............");
  return {
    invocation: text.invocation,
    shloka: text[kind].shloka,
    title: `॥ ${text[kind].title} ॥`,
    main: `${fill(text.panchanga)} ${span.muhurta} ${fill(text[kind].body)}`,
    // The day before carries its own date and lagna; without it, the general words.
    purvanga: before?.muhurta ?? text.purvanga,
    closing: text.closing,
    computed: text.computed,
  };
}

/** The patrika as plain text, for copying. */
export function patrikaText(props: PatrikaProps) {
  const words = patrikaWords(props);
  return [words.invocation, words.shloka, words.title, words.main, words.purvanga, words.closing].join("\n\n");
}

/** A vratapatrika or lagnapatrika: the server's sentences with the names filled in. */
export function PatrikaSheet(props: PatrikaProps) {
  const words = patrikaWords(props);
  return (
    <article className="whitespace-pre-line" lang="ne">
      <div className="china-deity justify-center">
        <img src="/china/ganesh.svg" alt={words.invocation} width={72} height={78} />
      </div>
      <p className="china-closing">{words.invocation}</p>
      <p className="china-closing">{words.shloka}</p>
      <h3 className="china-ribbon">{words.title}</h3>
      <p className="china-text">{words.main}</p>
      <p className="china-text">{words.purvanga}</p>
      <p className="china-closing">{words.closing}</p>
      <p className="china-closing">{words.computed}</p>
    </article>
  );
}
