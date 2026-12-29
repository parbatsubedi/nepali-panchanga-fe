import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { ApiError } from "@/lib/secure/api";

/** What went wrong and what to do, in the reader's language. */
export function useExplain() {
  const t = useTranslations("errors");
  return useCallback(
    (error: unknown) => {
      const say = (key: string) => t(key as Parameters<typeof t>[0]);
      // The API already answers in this language when there is no friendlier wording here.
      if (error instanceof ApiError) return t.has(error.code as Parameters<typeof t>[0]) ? say(error.code) : error.message;
      if (error instanceof Error) {
        if (error.message === "unsupported-browser") return t("unsupportedBrowser");
        if (error.name === "NotAllowedError") return t("blocked");
        if (error.name === "NotFoundError") return t("noCamera");
      }
      return t("generic");
    },
    [t],
  );
}
