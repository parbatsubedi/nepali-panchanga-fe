"use client";

import * as m from "motion/react-m";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useExplain } from "./copy";

export function Field({ label, hint, type, ...props }: React.ComponentProps<"input"> & { label: string; hint?: string }) {
  const id = useId();
  const t = useTranslations("connect");
  const [shown, setShown] = useState(false);
  const secret = type === "password";
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          type={secret && shown ? "text" : type}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={secret ? "h-11 pr-12" : "h-11"}
          {...props}
        />
        {secret && (
          <button
            type="button"
            aria-label={shown ? t("hidePassword") : t("showPassword")}
            aria-pressed={shown}
            onClick={() => setShown(!shown)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

export function Problem({ message }: { message: string }) {
  return (
    <p role="alert" className={message ? "text-sm text-destructive" : "sr-only"}>
      {message}
    </p>
  );
}

/** Runs one action at a time and keeps what went wrong. */
export function useAction() {
  const explain = useExplain();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setProblem("");
    try {
      await work();
    } catch (error) {
      setProblem(explain(error));
    } finally {
      setBusy(false);
    }
  }
  return { busy, problem, run };
}

export function Submit({ busy, children, ...props }: React.ComponentProps<typeof Button> & { busy: boolean }) {
  const t = useTranslations("connect");
  return (
    <Button type="submit" size="lg" disabled={busy} {...props}>
      {busy ? t("wait") : children}
    </Button>
  );
}

/** A row of tabs with a sliding underline. */
export function Tabs<T extends string>({
  name,
  value,
  onChange,
  options,
}: {
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string; badge?: number }[];
}) {
  return (
    <div role="group" aria-label={name} className="flex gap-1 border-b">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="relative min-h-11 px-3 text-sm text-muted-foreground outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:text-foreground"
        >
          {option.label}
          {!!option.badge && <span className="ml-1 font-mono text-xs tabular-nums text-primary">{option.badge}</span>}
          {value === option.value && (
            <m.span
              layoutId={`${name}-tab`}
              className="absolute inset-x-3 -bottom-px h-0.5 bg-primary"
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
        </button>
      ))}
    </div>
  );
}
