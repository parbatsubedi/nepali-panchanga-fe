"use client";

import * as m from "motion/react-m";
import { useTranslations } from "next-intl";
import { useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/secure/api";
import { useExplain } from "./copy";

/** A labelled input. What is wrong is said on its top line, at the left, and the border turns red from there. */
export function Field({
  label,
  hint,
  type,
  error,
  invalid,
  patternError,
  missing,
  lead,
  ...props
}: React.ComponentProps<"input"> & { label: string; hint?: string; error?: string; invalid?: boolean; patternError?: string; missing?: string; lead?: React.ReactNode }) {
  const id = useId();
  const still = useReducedMotion();
  const t = useTranslations("connect");
  const [shown, setShown] = useState(false);
  // The browser's own check, and whether the reader has typed since being told.
  const [refused, setRefused] = useState("");
  const [edited, setEdited] = useState(false);
  const [given, setGiven] = useState(error);
  if (given !== error) {
    setGiven(error);
    setEdited(false);
  }
  const secret = type === "password";
  const message = refused || (edited ? "" : error);
  const wrong = !!message || (!!invalid && !edited);
  function say(input: HTMLInputElement) {
    const { validity } = input;
    setRefused(
      validity.valueMissing
        ? (missing ?? input.validationMessage)
        : validity.typeMismatch
          ? t("invalidEmail")
          : validity.patternMismatch
            ? (patternError ?? t("invalidPhone"))
            : validity.tooShort
              ? (hint ?? input.validationMessage)
              : input.validationMessage,
    );
  }
  const said = [message && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ");
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative flex">
        {lead}
        <Input
          id={id}
          type={secret && shown ? "text" : type}
          aria-invalid={wrong || undefined}
          aria-describedby={said || undefined}
          // The red line is drawn over the box, so the box itself does not change.
          className={`h-11 aria-invalid:border-input! aria-invalid:ring-0! ${secret ? "pr-12" : ""} ${lead ? "rounded-l-none" : ""}`}
          onInvalid={(event) => {
            // Said here rather than in the browser's bubble.
            event.preventDefault();
            const input = event.currentTarget;
            say(input);
            if (input.form?.querySelector("input:invalid") === input) input.focus();
          }}
          // Leaving a field empty or wrong says so for that field only.
          onBlur={(event) => {
            if (!event.currentTarget.validity.valid) say(event.currentTarget);
          }}
          onInput={(event) => {
            const input = event.currentTarget;
            // Spaces alone are as good as empty.
            input.setCustomValidity(input.required && input.value && !input.value.trim() ? missing ?? " " : "");
            setRefused("");
            setEdited(true);
          }}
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
        {wrong && (
          <m.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-md border-[1.5px] border-destructive"
            initial={still ? false : { clipPath: "circle(0% at 15% 0%)" }}
            animate={{ clipPath: "circle(150% at 15% 0%)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
        {/* Laid over the line, so that nothing moves for it. */}
        {message && (
          <p id={`${id}-error`} role="alert" className="absolute -top-2 left-2 max-w-[calc(100%-1rem)] truncate bg-background px-1 text-xs leading-4 text-destructive">
            {message}
          </p>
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
  // The server's code, by which a form puts the message on the right field.
  const [code, setCode] = useState("");
  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setProblem("");
    setCode("");
    try {
      await work();
    } catch (error) {
      setProblem(explain(error));
      setCode(error instanceof ApiError ? error.code : "");
    } finally {
      setBusy(false);
    }
  }
  return { busy, problem, code, run };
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
