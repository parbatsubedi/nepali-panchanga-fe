import type { LucideIcon } from "lucide-react";

/** Says that there is nothing here yet, and offers what would fill it. */
export function EmptyState({ icon: Icon, children, action }: { icon: LucideIcon; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-10 text-center text-muted-foreground">
      <Icon aria-hidden className="size-6" strokeWidth={1.5} />
      <p className="max-w-[40ch] text-sm">{children}</p>
      {action}
    </div>
  );
}
