"use client";

import Script from "next/script";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { registerGoogle, registerPhone, resetIdentity, signIn, startPhone, type Account } from "@/lib/secure/account";
import type { Store } from "@/lib/secure/store";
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
  if (!googleClient) return null;
  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        onReady={() => {
          const google = (window as unknown as { google: Google }).google;
          google.accounts.id.initialize({ client_id: googleClient, callback: (reply) => onToken(reply.credential) });
          if (holder.current) google.accounts.id.renderButton(holder.current, { theme: "outline", size: "large" });
        }}
      />
      <div ref={holder} />
    </>
  );
}

const values = (form: HTMLFormElement) => Object.fromEntries(new FormData(form)) as Record<string, string>;

export function SignIn({ store, base, onDone }: { store: Store; base: string; onDone: (account: Account) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [registration, setRegistration] = useState("");
  const [lost, setLost] = useState(false);
  const [googleToken, setGoogleToken] = useState("");
  const { busy, problem, run } = useAction();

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
        onDone(await registerGoogle(store, base, googleToken, entered.username));
      } else if (!registration) {
        const phone = entered.phone.replace(/[\s-]/g, "");
        setRegistration((await startPhone(base, phone, entered.email)).registration_id);
      } else {
        onDone(
          await registerPhone(store, base, {
            registration_id: registration,
            phone_code: entered.phone_code,
            email_code: entered.email_code,
            username: entered.username,
            password: entered.password,
          }),
        );
      }
    });

  const google = (token: string) =>
    run(async () => {
      if (mode === "register") setGoogleToken(token);
      else onDone(await signIn(store, base, { id_token: token }));
    });

  return (
    <div className="grid gap-10 md:grid-cols-12">
      <div className="space-y-4 md:col-span-5">
        <h1 className="font-heading text-4xl tracking-[-0.025em]">संवाद</h1>
        <p className="max-w-[45ch] text-muted-foreground">
          परिवार र पूजाका लागि निजी च्याट र भिडियो कल। सन्देश तपाईंको यन्त्रमै बन्द हुन्छन्; सर्भरले पढ्न सक्दैन।
        </p>
      </div>
      <div className="max-w-md space-y-5 md:col-span-7">
        <Tabs
          name="प्रवेश"
          value={mode}
          onChange={(value) => {
            setMode(value);
            setRegistration("");
            setGoogleToken("");
          }}
          options={[
            { value: "login", label: "लग इन" },
            { value: "register", label: "नयाँ खाता" },
          ]}
        />
        {/* Keyed by step, so that nothing typed in one step stays in the next one's fields. */}
        <form
          key={`${mode}-${registration ? "codes" : googleToken ? "google" : "start"}`}
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            void (mode === "login" ? login : register)(event.currentTarget);
          }}
        >
          {mode === "login" ? (
            <>
              <Field label="प्रयोगकर्ता नाम वा मोबाइल नम्बर" name="identifier" autoComplete="username" required />
              <Field label="पासवर्ड" name="password" type="password" autoComplete="current-password" required />
              <label className="flex items-start gap-2 text-sm text-muted-foreground">
                <input type="checkbox" className="mt-1" checked={lost} onChange={(event) => setLost(event.target.checked)} />
                <span>पुरानो यन्त्र हरायो। नयाँ कुञ्जी बनाउनुहोस् (पुराना सन्देश फर्कंदैनन्)।</span>
              </label>
            </>
          ) : googleToken ? (
            <Field label="प्रयोगकर्ता नाम" name="username" hint="३ देखि ३० अंग्रेजी अक्षर वा अंक" autoComplete="username" required />
          ) : !registration ? (
            <>
              <Field label="मोबाइल नम्बर" name="phone" type="tel" placeholder="+977 98XXXXXXXX" autoComplete="tel" required />
              <Field label="इमेल" name="email" type="email" autoComplete="email" required />
            </>
          ) : (
            <>
              <Field label="SMS मा आएको कोड" name="phone_code" inputMode="numeric" autoComplete="one-time-code" required />
              <Field label="इमेलमा आएको कोड" name="email_code" inputMode="numeric" required />
              <Field label="प्रयोगकर्ता नाम" name="username" hint="३ देखि ३० अंग्रेजी अक्षर वा अंक" autoComplete="username" required />
              <Field label="पासवर्ड" name="password" type="password" hint="कम्तीमा १० अक्षर" minLength={10} autoComplete="new-password" required />
            </>
          )}
          <Problem message={problem} />
          <div className="flex flex-wrap items-center gap-3">
            <Submit busy={busy}>
              {mode === "login" ? "लग इन गर्नुहोस्" : registration || googleToken ? "खाता बनाउनुहोस्" : "कोड पठाउनुहोस्"}
            </Submit>
            {(registration || googleToken) && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setRegistration("");
                  setGoogleToken("");
                }}
              >
                पछाडि
              </Button>
            )}
          </div>
        </form>
        <GoogleButton onToken={google} />
      </div>
    </div>
  );
}
