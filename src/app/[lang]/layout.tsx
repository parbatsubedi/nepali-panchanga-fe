import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Geist, Geist_Mono, Newsreader, Noto_Sans_Devanagari, Noto_Serif_Devanagari } from "next/font/google";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { AccountLink } from "@/components/account-link";
import { LanguageSwitch } from "@/components/language-switch";
import { MotionProvider } from "@/components/motion-provider";
import { PlacePicker } from "@/components/place-picker";
import { SiteNav } from "@/components/site-nav";
import { ThemeSwitch, themeScript } from "@/components/theme-switch";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { placeState } from "@/lib/place-state";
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
  const { place, path } = await selected();
  return <PlacePicker current={place.name} initial={await placeState(await getLocale(), path)} />;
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
            <main className="mx-auto w-full max-w-(--page) flex-1 px-(--gutter) pt-8 pb-14">{children}</main>
            <footer className="border-t">
              <p className="mx-auto max-w-(--page) px-(--gutter) py-4 text-center text-sm text-muted-foreground">{t("footer")}</p>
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
