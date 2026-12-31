"use client";

import { useRef } from "react";

const WIDTH_MM = 150;

/**
 * A printed sheet with its print button: one page exactly as long as the sheet.
 * `inline` puts it inside a page of the site, of which only the sheet prints.
 */
export function PrintPage({ label, inline, children }: { label: string; inline?: boolean; children: React.ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null);
  const print = async () => {
    await document.fonts.ready;
    const height = Math.ceil(((sheet.current?.scrollHeight ?? 1000) * 25.4) / 96) + 2;
    const page = document.createElement("style");
    page.textContent = `@page { size: ${WIDTH_MM}mm ${height}mm; margin: 0 }`;
    document.head.append(page);
    addEventListener("afterprint", () => page.remove(), { once: true });
    window.print();
  };
  return (
    <div className={inline ? "print-inline flex flex-col items-start gap-4" : "china-page"}>
      <button
        type="button"
        onClick={print}
        className="china-print h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98]"
      >
        {label}
      </button>
      <div className={inline ? "max-w-full overflow-x-auto" : undefined}>
        <div ref={sheet} className="china" lang="ne">
          {children}
        </div>
      </div>
    </div>
  );
}
