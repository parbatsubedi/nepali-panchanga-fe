import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Geist, Geist_Mono, Newsreader, Noto_Sans_Devanagari, Noto_Serif_Devanagari } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { AccountLink } from "@/components/account-link";
import { ChoiceSelect } from "@/components/choice-select";
import { LanguageSwitch } from "@/components/language-switch";
import { MotionProvider } from "@/components/motion-provider";
import { SiteNav } from "@/components/site-nav";
import { ThemeSwitch, themeScript } from "@/components/theme-switch";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { chooseCity } from "@/lib/choose";
import { cities } from "@/lib/cities";
import { selected } from "@/lib/selected";
import "../globals.css";

const sans = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Newsreader({ variable: "--font-newsreader", subsets: ["latin"] });
const devanagari = Noto_Sans_Devanagari({ variable: "--font-deva", subsets: ["devanagari"] });
const devanagariDisplay = Noto_Serif_Devanagari({ variable: "--font-deva-serif", subsets: ["devanagari"] });

export const generateStaticParams = () => routing.locales.map((lang) => ({ lang }));

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("app");
  return { title: { default: t("title"), template: `%s · ${t("brand")}` }, description: t("description") };
}

async function Choices() {
  const { city } = await selected();
  const [t, place] = await Promise.all([getTranslations("app"), getTranslations("cities")]);
  return (
    <div>
      <ChoiceSelect label={t("place")} value={city.id} options={cities.map(({ id }) => ({ id, name: place(id) }))} choose={chooseCity} />
    </div>
  );
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLocale();
  if (!hasLocale(routing.locales, lang)) notFound();
  const t = await getTranslations("app");
  const fonts = [sans, mono, display, devanagari, devanagariDisplay].map((f) => f.variable).join(" ");
  return (
    <html lang={lang} className={`${fonts} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <MotionProvider>
            {/* The double rule of a printed पात्रो's masthead. */}
            <header className="border-b-4 border-double border-foreground/40">
              <div className="mx-auto max-w-6xl px-4">
                {/* On a phone: name and sign-in, then the settings on their own line. */}
                <div className="flex flex-wrap items-center gap-x-4 border-b border-foreground/15 py-1">
                  <Link href="/" className="font-heading mr-auto py-2 text-2xl tracking-[-0.025em] sm:text-3xl">
                    {t("brand")}
                  </Link>
                  <div className="order-last flex w-full items-center justify-between gap-x-3 sm:order-none sm:w-auto">
                    <Suspense fallback={<div className="h-11 w-28" />}>
                      <Choices />
                    </Suspense>
                    <LanguageSwitch />
                    <ThemeSwitch />
                  </div>
                  <Suspense fallback={<div className="h-11 w-20" />}>
                    <AccountLink />
                  </Suspense>
                </div>
                <Suspense fallback={<div className="h-12" />}>
                  <SiteNav />
                </Suspense>
              </div>
            </header>
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
            <footer className="border-t-4 border-double border-foreground/40">
              <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted-foreground">{t("footer")}</p>
            </footer>
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
