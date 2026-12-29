"use client";

import { useEffect, useRef } from "react";

/** A native dialog: it holds focus, and Escape closes it. */
export function Dialog({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onClose={onClose}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-lg border bg-background p-4 text-foreground backdrop:bg-black/50"
    >
      {children}
    </dialog>
  );
}
