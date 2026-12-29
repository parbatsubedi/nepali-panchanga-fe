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
    <div className="min-w-0">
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
      <body className="np-root flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <MotionProvider>
            <header className="np-header">
              <div>
                <Link href="/" className="np-brand">
                  {t("brand")}
                </Link>
                <Suspense fallback={<nav />}>
                  <SiteNav />
                </Suspense>
                <div className="np-header-end">
                  <Suspense fallback={<div className="h-9 w-28" />}>
                    <Choices />
                  </Suspense>
                  <LanguageSwitch />
                  <ThemeSwitch />
                  <Suspense fallback={<div className="h-11 w-20" />}>
                    <AccountLink />
                  </Suspense>
                </div>
              </div>
            </header>
            <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 pt-8 pb-14 sm:px-6">{children}</main>
            <footer className="border-t">
              <p className="mx-auto max-w-[1240px] px-4 py-4 text-sm text-muted-foreground sm:px-6">{t("footer")}</p>
            </footer>
            <Suspense>
              <SiteNav tabs />
            </Suspense>
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
