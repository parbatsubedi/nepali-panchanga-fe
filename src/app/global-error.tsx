"use client";

import messages from "../../messages/fatal.json";

/** Shown when the layout itself fails, so there is no translation provider: the address names the language. */
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  const lang = globalThis.location?.pathname.startsWith("/en") ? "en" : "ne";
  const text = messages[lang];
  return (
    <html lang={lang}>
      <body>
        <h1>{text.title}</h1>
        <p>{text.text}</p>
        <button type="button" onClick={reset}>
          {text.retry}
        </button>
      </body>
    </html>
  );
}
