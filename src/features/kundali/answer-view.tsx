import type { Answer } from "@/lib/api/types";
import { AnswerWhy } from "./answer-why";

/** One answer: the direct reply with why it was given beside it, then the rest part by part. */
export function AnswerView({ answer }: { answer: Answer }) {
  return (
    <div className="pt-2">
      <div className="flex items-start gap-2">
        <p className="grow whitespace-pre-line font-semibold">{answer.answer}</p>
        {answer.why && <AnswerWhy question={answer.question} answer={answer.answer} why={answer.why} />}
      </div>
      {answer.details?.map((part) => (
        <section key={part.title} className="pt-3">
          <h4 className="np-muted font-semibold">{part.title}</h4>
          <p className="whitespace-pre-line">{part.text}</p>
        </section>
      ))}
    </div>
  );
}
