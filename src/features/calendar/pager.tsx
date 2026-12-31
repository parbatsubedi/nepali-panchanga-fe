import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "cn";

type Step = { label: string; href?: string };

/** A page title with previous and next. An arrow with nowhere to go is shown disabled. */
export function Pager({ title, sub, previous, next, children }: {
  title: string;
  sub?: string;
  previous: Step;
  next: Step;
  children?: React.ReactNode;
}) {
  return (
    <header className="np-pager">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="np-pager-end">
        {children}
        {[previous, next].map((step, i) => {
          const Arrow = i ? ChevronRight : ChevronLeft;
          return (
            <Link
              key={step.label}
              href={step.href ?? "#"}
              aria-label={step.label}
              aria-disabled={step.href ? undefined : true}
              className={cn("np-btn np-btn--outline np-btn--md np-btn--icon", !step.href && "is-off")}
            >
              <Arrow className="size-4" aria-hidden />
            </Link>
          );
        })}
      </div>
    </header>
  );
}
