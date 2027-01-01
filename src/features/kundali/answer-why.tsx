"use client";

import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import type { Why } from "@/lib/api/types";

/**
 * An info button that slides in why a question got its answer. The server writes all of it.
 * A full-height drawer on a dark backdrop, so that the page behind is not read along with it.
 */
export function AnswerWhy({ question, answer, why }: { question: string; answer: string; why: Why }) {
  const t = useTranslations("kundali");
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        aria-label={t("whyAnswer")}
        title={t("whyAnswer")}
        className="shrink-0 rounded-md p-2 text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground"
        onClick={() => dialog.current?.showModal()}
      >
        <Info className="size-4" aria-hidden />
      </button>
      {/* A click on the backdrop closes it, as does Escape. */}
      <dialog
        ref={dialog}
        aria-label={question}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="my-0 ml-auto mr-0 h-dvh max-h-dvh w-[min(30rem,100vw)] border-l bg-background text-foreground transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] backdrop:bg-black/85 starting:translate-x-full motion-reduce:transition-none"
      >
        <div className="flex flex-col gap-4 p-5">
          <h2 className="np-h2">{question}</h2>
          <p className="whitespace-pre-line font-semibold">{answer}</p>
          <p>{why.summary}</p>
          {why.groups.map((group) => (
            <section key={group.title} className="border-t pt-3">
              <h3 className="font-semibold">{group.title}</h3>
              <p className="np-muted">{group.about}</p>
              <ul className="pt-1">
                {group.items.map((item) => (
                  <li key={item.text} className="flex gap-3 py-1">
                    <span className={`np-mono w-10 shrink-0 ${item.effect < 0 ? "text-destructive" : "text-primary"}`}>
                      {item.points}
                    </span>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <button type="button" className="np-btn np-btn--outline np-btn--md self-end" onClick={() => dialog.current?.close()}>
            {t("close")}
          </button>
        </div>
      </dialog>
    </>
  );
}
