import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

const pages = [
  ["/kundali", "chart"],
  ["/kundali/patrika", "patrika"],
  ["/kundali/beliefs/dreams", "dreams"],
  ["/kundali/beliefs/moles", "moles"],
] as const;

/** The pages of the Jyotish section; `current` is told, so that nothing waits on the address. */
export function JyotishNav({ current }: { current: (typeof pages)[number][1] }) {
  const t = useTranslations("jyotish");
  return (
    <nav aria-label={t("label")} className="np-seg flex-wrap self-start">
      {pages.map(([href, key]) => (
        <Link key={href} href={href} aria-current={current === key ? "page" : undefined}>
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}
