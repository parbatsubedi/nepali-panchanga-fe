"use client";

import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState, useTransition } from "react";
import { listPlaces } from "@/lib/choose";
import type { Location } from "@/lib/places";

/** The three option lists and what is chosen in each, ready before the reader opens them. */
export interface PlaceState {
  lists: [Location[], Location[], Location[]];
  chosen: [number, number, number];
}

const labels = ["province", "district", "localLevel"] as const;

/** Province, district, local level. Submits the local level's id as `name`. */
export function PlaceFields({ initial, name, onState }: {
  initial: PlaceState;
  name?: string;
  onState?: (state: PlaceState) => void;
}) {
  const [state, setState] = useState(initial);
  const [pending, start] = useTransition();
  const lang = useLocale();
  const t = useTranslations("places");
  const id = useId();

  // Choosing higher up starts again at the first place below it.
  const choose = (level: number, value: number) =>
    start(async () => {
      const lists: PlaceState["lists"] = [...state.lists];
      const chosen: PlaceState["chosen"] = [...state.chosen];
      chosen[level] = value;
      for (let below = level + 1; below < 3; below++) {
        lists[below] = await listPlaces(lang, chosen[below - 1]);
        chosen[below] = lists[below][0]?.id ?? 0;
      }
      setState({ lists, chosen });
      onState?.({ lists, chosen });
    });

  return (
    <div className="grid w-full gap-3" aria-busy={pending}>
      {labels.map((label, level) => (
        <div className="np-select w-full" key={label}>
          <label htmlFor={`${id}-${label}`}>{t(label)}</label>
          <div>
            <select
              id={`${id}-${label}`}
              name={level === 2 ? name : undefined}
              value={state.chosen[level]}
              disabled={pending || !state.lists[level].length}
              onChange={(e) => choose(level, Number(e.target.value))}
            >
              {state.lists[level].map((place) => (
                <option key={place.id} value={place.id}>
                  {place.name}
                </option>
              ))}
            </select>
            <ChevronDown className="np-icon size-4" aria-hidden />
          </div>
        </div>
      ))}
    </div>
  );
}
