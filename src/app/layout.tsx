import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Geist, Geist_Mono, Newsreader, Noto_Sans_Devanagari, Noto_Serif_Devanagari } from "next/font/google";
import { MotionProvider } from "@/components/motion-provider";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const sans = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const display = Newsreader({ variable: "--font-newsreader", subsets: ["latin"] });
const devanagari = Noto_Sans_Devanagari({ variable: "--font-deva", subsets: ["devanagari"] });
const devanagariDisplay = Noto_Serif_Devanagari({ variable: "--font-deva-serif", subsets: ["devanagari"] });

export const metadata: Metadata = {
  title: { default: "नेपाली पात्रो · PatroSetu", template: "%s · PatroSetu" },
  description: "Nepali Bikram Sambat calendar with tithi, panchanga, festivals and date conversion.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [sans, mono, display, devanagari, devanagariDisplay].map((f) => f.variable).join(" ");
  return (
    <html lang="ne" className={`${fonts} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <MotionProvider>
          <header className="border-b">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4">
              <Link href="/" className="font-heading py-3 text-lg tracking-[-0.025em]">
                पात्रोसेतु
              </Link>
              <Suspense fallback={<div className="h-13" />}>
                <SiteNav />
              </Suspense>
            </div>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
          <footer className="border-t">
            <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted-foreground">
              वि.सं. २०८३ का प्रकाशित चाडपर्व:{" "}
              <a className="underline underline-offset-2" href="https://miti.yarsahimalaya.com">
                मिति (Yarsa Himalaya)
              </a>
              ,{" "}
              <a className="underline underline-offset-2" href="https://creativecommons.org/licenses/by/4.0/">
                CC BY 4.0
              </a>
              । अन्य मान गणना गरिएका हुन्।
            </p>
          </footer>
        </MotionProvider>
      </body>
    </html>
  );
}
