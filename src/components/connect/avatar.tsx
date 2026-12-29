import { initials } from "@/lib/chat";

/** The first letters of a name, in a circle. */
export function Avatar({ name, className = "size-9 text-sm" }: { name: string; className?: string }) {
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-primary ${className}`}>
      {initials(name)}
    </span>
  );
}
