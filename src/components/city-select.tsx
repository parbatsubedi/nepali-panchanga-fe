"use client";

import { useTransition } from "react";
import { chooseCity } from "@/lib/choose-city";
import { cities, type CityId } from "@/lib/cities";

export function CitySelect({ value }: { value: CityId }) {
  const [pending, start] = useTransition();
  return (
    <select
      key={value}
      aria-label="स्थान"
      defaultValue={value}
      disabled={pending}
      onChange={(e) => {
        const id = e.target.value;
        start(() => chooseCity(id));
      }}
      className="h-8 rounded-md border bg-background px-2 text-sm transition-opacity duration-150 disabled:opacity-60"
    >
      {cities.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
