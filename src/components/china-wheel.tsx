import { byHouse, toNepaliDigits } from "@/lib/format";

const at = (radius: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180;
  return [150 + radius * Math.cos(a), 150 - radius * Math.sin(a)].map((v) => Number(v.toFixed(1))) as [number, number];
};

/** The round chart of a printed china: twelve houses, the first at the top, counted anticlockwise. */
export function ChinaWheel({
  centre,
  lagnaSign,
  placed,
}: {
  centre: string;
  lagnaSign: number;
  placed: { id: number; house: number }[];
}) {
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label={centre}>
      <g fill="none" stroke="#b3161b" strokeWidth="1.6">
        <circle cx="150" cy="150" r="146" />
        <circle cx="150" cy="150" r="141" />
        <circle cx="150" cy="150" r="38" />
        {Array.from({ length: 12 }, (_, i) => {
          const [x1, y1] = at(38, 75 + i * 30);
          const [x2, y2] = at(141, 75 + i * 30);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <text x="150" y="156" textAnchor="middle" fontSize="18" fill="#b3161b">
        {centre}
      </text>
      {byHouse(placed).map((marks, i) => {
        const [sx, sy] = at(122, 90 + i * 30);
        const [x, y] = at(84, 90 + i * 30);
        return (
          <g key={i} textAnchor="middle">
            <text x={sx} y={sy + 4} fontSize="11" fill="#b3161b">
              {toNepaliDigits(((lagnaSign - 1 + i) % 12) + 1)}
            </text>
            {marks.map((mark, line) => (
              <text key={mark} x={x} y={y + 4 + (line - (marks.length - 1) / 2) * 13} fontSize="13" fill="#12307a">
                {mark}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}
