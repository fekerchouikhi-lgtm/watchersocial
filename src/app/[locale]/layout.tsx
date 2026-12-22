import type { Metadata } from "next";
import { Inter, Noto_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getDictionary } from "@/i18n";
import { dir, isLocale } from "@/i18n/config";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const notoArabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--font-noto-arabic", display: "swap", weight: ["400", "500", "600", "700"] });

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('wf_theme');var dark=t?t==='dark':true;document.documentElement.classList.toggle('dark',dark);}catch(e){}})();`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "en";
  const dict = getDictionary(locale);
  return {
    title: {
      default: `${dict.common.brand} — ${dict.common.tagline}`,
      template: `%s · ${dict.common.brand}`,
    },
    description: dict.landing.subtitle,
    openGraph: {
      title: `${dict.common.brand} — ${dict.common.tagline}`,
      description: dict.landing.subtitle,
      siteName: dict.common.brand,
      type: "website",
      locale,
    },
    twitter: {
      card: "summary_large_image",
      title: `${dict.common.brand} — ${dict.common.tagline}`,
      description: dict.landing.subtitle,
    },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: "/en",
        fr: "/fr",
        ar: "/ar",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;

  return (
    <html lang={locale} dir={dir(locale)} className={`${inter.variable} ${notoArabic.variable} dark`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <SiteHeader locale={locale} />
        <div className="flex-1">{children}</div>
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
