"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useTranslations } from "next-intl";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

type State = "idle" | "copied" | "failed";

const labels = { idle: "copy", copied: "copied", failed: "copyFailed" } as const;

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<State>("idle");

  const t = useTranslations("calendar");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <Button variant="outline" onClick={copy} aria-live="polite">
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={state}
          className="inline-flex items-center gap-1.5"
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          {state === "copied" ? <Check /> : <Copy />}
          {t(labels[state])}
        </m.span>
      </AnimatePresence>
    </Button>
  );
}
