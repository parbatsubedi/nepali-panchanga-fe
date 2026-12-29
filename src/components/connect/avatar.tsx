/** The initials the server gives a person or group, in a circle. */
export function Avatar({ initials, className = "size-9 text-sm" }: { initials?: string; className?: string }) {
  if (!initials) return null;
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-primary ${className}`}>
      {initials}
    </span>
  );
}
