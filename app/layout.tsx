import type { Metadata } from "next";
import localFont from "next/font/local";
import { Plus_Jakarta_Sans, Noto_Nastaliq_Urdu } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";
import { LanguageProvider } from "@/components/language-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AnalyticsHook } from "@/components/analytics-hook";
import { Toaster } from "@/components/ui/sonner";
import { getPublicConfig } from "@/lib/config";
import type { Lang } from "@/lib/i18n";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});
const display = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});
const urdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  variable: "--font-urdu",
  display: "swap",
});

export function generateMetadata(): Metadata {
  const publicConfig = getPublicConfig();
  return {
    metadataBase: new URL(publicConfig.siteUrl),
    title: "ShiftSaathi — Moving cost estimator & quote scanner for Pakistan",
    description:
      "Check what your house move across Pakistan should cost, scan a WhatsApp mover quote for hidden traps, and contribute anonymous quotes — in English or Urdu.",
    keywords: [
      "movers and packers Pakistan",
      "house shifting cost",
      "move cost estimator",
      "is my quote fair",
      "Islamabad",
      "Karachi",
      "Lahore",
    ],
    openGraph: {
      title: "ShiftSaathi — Moving cost estimator & quote scanner for Pakistan",
      description:
        "Know what your move should cost before you haggle. Free, no account needed, English & Urdu.",
      type: "website",
      siteName: "ShiftSaathi",
    },
    twitter: {
      card: "summary_large_image",
      title: "ShiftSaathi — Moving cost estimator for Pakistan",
      description:
        "Instant PKR range, WhatsApp quote scanner, and anonymous community benchmarks.",
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const publicConfig = getPublicConfig();
  const cookieLang = cookies().get("lang")?.value;
  const lang: Lang = cookieLang === "ur" ? "ur" : "en";

  return (
    <html
      lang={lang}
      dir={lang === "ur" ? "rtl" : "ltr"}
      suppressHydrationWarning
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${urdu.variable} min-h-screen font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <LanguageProvider initialLang={lang}>
            <div className="flex min-h-screen flex-col">
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <SiteFooter />
            </div>
            <Toaster />
            <AnalyticsHook
              endpoint={publicConfig.analyticsEndpoint}
              siteId={publicConfig.analyticsSiteId}
            />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
