/** A picture of the tithi's number (1–30), not an astronomical phase: 15 is full, 30 is new. */
export function MoonPhase({ tithi, size = 16, label }: { tithi: number; size?: number; label?: string }) {
  const r = 11;
  const crescent = Math.cos((tithi * 12 * Math.PI) / 180);
  const waxing = tithi <= 15;
  const gibbous = crescent < 0;
  const lit =
    tithi === 15
      ? "M12 1A11 11 0 0 1 12 23A11 11 0 0 1 12 1Z"
      : `M12 1A11 11 0 0 ${waxing ? 1 : 0} 12 23A${(Math.abs(crescent) * r).toFixed(2)} 11 0 0 ${(waxing ? gibbous : !gibbous) ? 1 : 0} 12 1Z`;
  return (
    <svg
      className="np-moon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle cx="12" cy="12" r={r} className="np-moon-dark" />
      {tithi !== 30 && <path d={lit} className="np-moon-lit" />}
      <circle cx="12" cy="12" r={r} className="np-moon-ring" strokeWidth={size > 40 ? 0.5 : 1.5} />
    </svg>
  );
}
