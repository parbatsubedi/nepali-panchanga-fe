"use client";

import { useRef } from "react";

const WIDTH_MM = 150;

/** A printed sheet with its print button: one page exactly as long as the sheet. */
export function PrintPage({ label, children }: { label: string; children: React.ReactNode }) {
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
    <div className="china-page" lang="ne">
      <button
        type="button"
        onClick={print}
        className="china-print h-9 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-transform duration-100 active:scale-[0.98]"
      >
        {label}
      </button>
      <div ref={sheet} className="china">
        {children}
      </div>
    </div>
  );
}
