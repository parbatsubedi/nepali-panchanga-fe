"use client";

import { useLocale, useTranslations } from "next-intl";
import Script from "next/script";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { registerEmail, registerGoogle, resetIdentity, signIn, startEmail, verifyEmail, type Account } from "@/lib/secure/account";
import { ApiError } from "@/lib/secure/api";
import type { Store } from "@/lib/secure/store";
import { DialCode, nepalDialCode } from "./dial-code";
import { Field, Problem, Submit, Tabs, useAction } from "./fields";

const googleClient = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type Google = {
  accounts: {
    id: {
      initialize: (options: { client_id: string; callback: (reply: { credential: string }) => void }) => void;
      renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
    };
  };
};

function GoogleButton({ onToken }: { onToken: (token: string) => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const t = useTranslations("connect");
  // Without a client id there is nothing to open, so say why instead of hiding the choice.
  if (!googleClient) {
    return (
      <div className="space-y-1">
        <Button type="button" variant="outline" size="lg" className="w-full" disabled aria-describedby="google-off">
          {t("google")}
        </Button>
        <p id="google-off" className="text-xs text-muted-foreground">
          {t("googleUnavailable")}
        </p>
      </div>
    );
  }
  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={() => {
          const google = (window as unknown as { google: Google }).google;
          google.accounts.id.initialize({ client_id: googleClient, callback: (reply) => onToken(reply.credential) });
          if (holder.current) {
            google.accounts.id.renderButton(holder.current, { theme: "outline", size: "large", text: "continue_with", locale });
          }
        }}
      />
      <div ref={holder} />
    </>
  );
}

/** The names inside an ID token, only to fill the form in; the server checks the token itself. */
function googleNames(token: string): { given_name?: string; family_name?: string } {
  try {
    const bytes = Uint8Array.from(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")), (letter) => letter.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return {};
  }
}

const values = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Record<string, string>;

export function SignIn({ store, base, onDone }: { store: Store; base: string; onDone: (account: Account) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [registration, setRegistration] = useState("");
  // The email code once the server has accepted it, which opens the last step.
  const [verified, setVerified] = useState("");
  // The username of an account just made, to sign in with.
  const [created, setCreated] = useState("");
  const [lost, setLost] = useState(false);
  const [dialCode, setDialCode] = useState(nepalDialCode);
  const [googleToken, setGoogleToken] = useState("");
  const { busy, problem, code, run } = useAction();
  // What the server refused belongs to a field where there is one.
  const on = (...codes: string[]) => (codes.includes(code) ? problem : undefined);
  const placed =
    mode === "login" ? code === "LOGIN_FAILED" : registration ? code === "CODE_INVALID" : !googleToken && (code === "EMAIL_REJECTED" || code === "INVALID");
  const t = useTranslations("connect");

  const login = (form: HTMLFormElement) =>
    run(async () => {
      const { identifier, password } = values(form);
      if (lost) {
        onDone(await resetIdentity(store, base, { identifier, password }, identifier));
      } else {
        onDone(await signIn(store, base, { identifier, password }));
      }
    });

  const register = (form: HTMLFormElement) =>
    run(async () => {
      const entered = values(form);
      if (googleToken) {
        onDone(await registerGoogle(store, base, googleToken, { first_name: entered.first_name, last_name: entered.last_name }));
      } else if (!registration) {
        // A number typed or filled in with its code is not given the code twice.
        const number = entered.phone.replace(/[\s-]/g, "");
        const phone = number.startsWith("+") ? number : `${dialCode}${number}`;
        setRegistration((await startEmail(base, phone, entered.email)).registration_id);
      } else if (!verified) {
        await verifyEmail(base, registration, entered.email_code);
        setVerified(entered.email_code);
      } else {
        const account = await registerEmail(store, base, {
          registration_id: registration,
          email_code: verified,
          first_name: entered.first_name,
          last_name: entered.last_name,
          password: entered.password,
        });
        restart();
        setMode("login");
        setCreated(account.username);
      }
    });

  const restart = () => {
    setRegistration("");
    setVerified("");
    setGoogleToken("");
  };

  const google = (token: string) =>
    run(async () => {
      if (mode === "register") return setGoogleToken(token);
      try {
        onDone(await signIn(store, base, { id_token: token }));
      } catch (error) {
        // "Continue" also means joining: an unknown Google account goes on to choose a username.
        if (!(error instanceof ApiError) || error.code !== "NOT_REGISTERED") throw error;
        setMode("register");
        setGoogleToken(token);
      }
    });

  return (
    <div className="grid gap-5 md:grid-cols-12 md:gap-10">
      <div className="space-y-5 md:col-span-5">
        <h1 className="font-heading text-4xl sm:text-5xl">{t("signInTitle")}</h1>
        <ul className="hidden max-w-[45ch] divide-y border-y text-sm md:block">
          {(["pointChat", "pointCall", "pointPrivate"] as const).map((point) => (
            <li key={point} className="py-3">
              {t(point)}
            </li>
          ))}
        </ul>
      </div>
      {/* One ruled sheet, the quickest way in at the top. */}
      <div className="w-full max-w-md space-y-5 border-t-2 border-foreground pt-5 md:col-span-7 md:justify-self-end">
        <GoogleButton onToken={google} />
        <p className="flex items-center gap-3 text-xs text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
          {t("or")}
        </p>
        <Tabs
          name={t("access")}
          value={mode}
          onChange={(value) => {
            setMode(value);
            restart();
            setCreated("");
          }}
          options={[
            { value: "login", label: t("login") },
            { value: "register", label: t("newAccount") },
          ]}
        />
        {/* Keyed by step, so that nothing typed in one step stays in the next one's fields. */}
        <form
          key={`${mode}-${verified ? "details" : registration ? "code" : googleToken ? "google" : "start"}-${created}`}
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void (mode === "login" ? login : register)(event.currentTarget);
          }}
        >
          {mode === "login" ? (
            <>
              {created && (
                <p role="status" className="text-sm">
                  {t("created", { username: created })}
                </p>
              )}
              <Field defaultValue={created} missing={t("enterIdentifier")} label={t("identifier")} name="identifier" autoComplete="username" invalid={code === "LOGIN_FAILED"} required />
              <Field label={t("password")} name="password" type="password" missing={t("enterPassword")} autoComplete="current-password" error={on("LOGIN_FAILED")} required />
              <label className="flex items-start gap-2 text-sm text-muted-foreground">
                <input type="checkbox" className="mt-1" checked={lost} onChange={(event) => setLost(event.target.checked)} />
                <span>{t("lost")}</span>
              </label>
            </>
          ) : googleToken ? (
            <>
              <Field missing={t("enterFirstName")} label={t("firstName")} name="first_name" defaultValue={googleNames(googleToken).given_name} autoComplete="given-name" maxLength={40} required />
              <Field missing={t("enterLastName")} label={t("lastName")} name="last_name" defaultValue={googleNames(googleToken).family_name} autoComplete="family-name" maxLength={40} required />
            </>
          ) : !registration ? (
            <>
              <p className="text-sm text-muted-foreground">{t("step", { step: 1 })}</p>
              <Field
                missing={t("enterPhone")}
                label={t("phone")}
                name="phone"
                type="tel"
                inputMode="numeric"
                placeholder={dialCode === nepalDialCode ? "98XXXXXXXX" : undefined}
                autoComplete="tel-national"
                pattern={dialCode === nepalDialCode ? "(\\+977[\\s\\-]*)?9([\\s\\-]*[0-9]){9}" : "[0-9]([\\s\\-]*[0-9]){5,13}"}
                patternError={t(dialCode === nepalDialCode ? "nepalPhone" : "invalidPhone")}
                lead={<DialCode base={base} value={dialCode} onChange={setDialCode} />}
                error={on("INVALID")}
                required
              />
              <Field missing={t("enterEmail")} label={t("email")} name="email" type="email" autoComplete="email" error={on("EMAIL_REJECTED")} required />
            </>
          ) : !verified ? (
            <>
              <p className="text-sm text-muted-foreground">{t("step", { step: 2 })}</p>
              <Field missing={t("enterEmailCode")} label={t("emailCode")} name="email_code" inputMode="numeric" autoComplete="one-time-code" error={on("CODE_INVALID")} required />
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">{t("step", { step: 3 })}</p>
              <Field missing={t("enterFirstName")} label={t("firstName")} name="first_name" autoComplete="given-name" maxLength={40} required />
              <Field missing={t("enterLastName")} label={t("lastName")} name="last_name" autoComplete="family-name" maxLength={40} required />
              <Field label={t("password")} name="password" type="password" missing={t("choosePassword")} hint={t("passwordHint")} minLength={10} autoComplete="new-password" required />
            </>
          )}
          <Problem message={placed ? "" : problem} />
          <div className="flex flex-wrap items-center gap-3">
            <Submit busy={busy} className="h-11 flex-1">
              {mode === "login" ? t("doLogin") : verified || googleToken ? t("create") : registration ? t("verify") : t("sendCode")}
            </Submit>
            {(registration || googleToken) && (
              <Button
                type="button"
                variant="ghost"
                onClick={restart}
              >
                {t("back")}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
