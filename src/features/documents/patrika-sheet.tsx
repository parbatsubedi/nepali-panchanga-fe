/* eslint-disable @next/next/no-img-element -- a printed drawing, loaded at once at a fixed size */
import type { Lagna } from "@/lib/api/types";

export interface PatrikaProps {
  day: Lagna;
  span: Lagna["lagnas"][number];
  kind: "vrata" | "vivah";
  facing: "east" | "north";
  names: Record<string, string>;
  place: string;
}

/** A vratapatrika or lagnapatrika: the server's sentences with the names filled in. */
export function PatrikaSheet({ day, span, kind, facing, names, place }: PatrikaProps) {
  const text = day.patrika;
  const values: Record<string, string> = { ...names, place, facing: text[facing] };
  const fill = (sentence: string) => sentence.replace(/\{(\w+)\}/g, (_, key: string) => values[key] || "..............");
  return (
    <article className="whitespace-pre-line" lang="ne">
      <div className="china-deity justify-center">
        <img src="/china/ganesh.svg" alt={text.invocation} width={72} height={78} />
      </div>
      <p className="china-closing">{text.invocation}</p>
      <p className="china-closing">{text[kind].shloka}</p>
      <h3 className="china-ribbon">{`॥ ${text[kind].title} ॥`}</h3>
      <p className="china-text">{`${fill(text.panchanga)} ${span.muhurta}`}</p>
      <p className="china-text">{fill(text[kind].body)}</p>
      <p className="china-text">{text.purvanga}</p>
      <p className="china-closing">{text.closing}</p>
      <p className="china-closing">{text.computed}</p>
    </article>
  );
}
