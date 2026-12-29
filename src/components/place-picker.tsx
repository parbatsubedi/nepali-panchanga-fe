"use client";

import { MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, useTransition } from "react";
import { choosePlace } from "@/lib/choose";
import { PlaceFields, type PlaceState } from "./place-fields";

/** The header's place: a button that opens the three selects. */
export function PlacePicker({ current, initial }: { current: string; initial: PlaceState }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [chosen, setChosen] = useState(initial.chosen[2]);
  const [pending, start] = useTransition();
  const t = useTranslations("places");

  const use = () =>
    start(async () => {
      await choosePlace(chosen);
      dialog.current?.close();
    });

  return (
    <>
      <button
        type="button"
        className="np-btn np-btn--outline np-btn--sm max-w-44 min-w-0"
        aria-label={t("change", { place: current })}
        disabled={!initial.lists[0].length}
        onClick={() => dialog.current?.showModal()}
      >
        <MapPin className="size-4 shrink-0" aria-hidden />
        <span className="truncate">{current}</span>
      </button>
      <dialog
        ref={dialog}
        aria-label={t("title")}
        className="m-auto w-[min(92vw,380px)] rounded-lg border bg-background p-5 text-foreground backdrop:bg-black/40"
      >
        <h2 className="np-h2">{t("title")}</h2>
        <PlaceFields key={initial.chosen.join()} initial={initial} onState={(state) => setChosen(state.chosen[2])} />
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="np-btn np-btn--ghost np-btn--md" onClick={() => dialog.current?.close()}>
            {t("cancel")}
          </button>
          <button type="button" className="np-btn np-btn--primary np-btn--md" disabled={pending} onClick={use}>
            {t("use")}
          </button>
        </div>
      </dialog>
    </>
  );
}
