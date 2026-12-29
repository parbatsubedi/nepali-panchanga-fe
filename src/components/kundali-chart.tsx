import { useLocale, useTranslations } from "next-intl";
import { byHouse, localDigits } from "@/lib/format";

// North Indian style: houses stay put, the first at the top, counted anticlockwise.
const centres = [
  [150, 72], [75, 30], [30, 75], [75, 150], [30, 225], [75, 270],
  [150, 228], [225, 270], [270, 225], [225, 150], [270, 75], [225, 30],
];

export function KundaliChart({
  title,
  lagnaSign,
  placed,
}: {
  title: string;
  /** 1 is Mesha. */
  lagnaSign: number;
  placed: { id: number; house: number }[];
}) {
  const lang = useLocale();
  const mark = useTranslations("marks");
  return (
    <figure>
      <figcaption className="mb-2 text-sm text-muted-foreground">{title}</figcaption>
      <svg viewBox="0 0 300 300" role="img" aria-label={title} className="w-full max-w-sm fill-foreground">
        <path
          d="M1 1H299V299H1Z M1 1L299 299 M299 1L1 299 M150 1L299 150L150 299L1 150Z"
          className="fill-none stroke-border"
        />
        {byHouse(placed, (id) => mark(String(id) as "1")).map((marks, i) => {
          const [x, y] = centres[i];
          return (
            <g key={i} textAnchor="middle">
              <text x={x} y={y - 8} className="fill-primary font-mono text-[11px]">
                {localDigits(((lagnaSign - 1 + i) % 12) + 1, lang)}
              </text>
              {[marks.slice(0, 3), marks.slice(3)].map((row, line) => (
                <text key={line} x={x} y={y + 8 + line * 15} className="text-[13px]">
                  {row.join(" ")}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
