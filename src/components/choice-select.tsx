"use client";

import { useTransition } from "react";

/** A select that saves the choice through a server action. */
export function ChoiceSelect({
  label,
  value,
  options,
  choose,
}: {
  label: string;
  value: string;
  options: readonly { id: string; name: string }[];
  choose: (id: string) => Promise<void>;
}) {
  const [pending, start] = useTransition();
  return (
    <select
      key={value}
      aria-label={label}
      defaultValue={value}
      disabled={pending}
      onChange={(e) => {
        const id = e.target.value;
        start(() => choose(id));
      }}
      className="h-11 sm:h-9 rounded-md border bg-background px-2 text-sm transition-opacity duration-150 disabled:opacity-60"
    >
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  );
}
