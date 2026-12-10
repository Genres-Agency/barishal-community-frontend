import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/layout/SiteFooter";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import ReduxProvider from "@/lib/providers/ReduxProviders";
import { LocaleProvider } from "@/lib/i18n";
import { CONTACT_EMAIL, SITE_DESCRIPTION_BN, SITE_NAME_BN, SITE_NAME_EN, SITE_URL } from "@/lib/site";
import { DEFAULT_OG_IMAGE, OG_SIZE } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { Anek_Bangla } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const anek = Anek_Bangla({
  subsets: ["bengali", "latin"],
  variable: "--font-anek",
  display: "swap",
  axes: ["wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME_BN} | লঞ্চ, বাস, ডাক্তার ও স্থানীয় সেবা — ${SITE_NAME_EN}`,
    template: `%s | ${SITE_NAME_BN}`,
  },
  description: SITE_DESCRIPTION_BN,
  applicationName: SITE_NAME_BN,
  keywords: [
    "বরিশাল",
    "বরিশাল লঞ্চ সময়সূচি",
    "ঢাকা বরিশাল লঞ্চ",
    "বরিশাল ডাক্তার চেম্বার",
    "শের-ই-বাংলা মেডিকেল",
    "নথুল্লাবাদ বাস টার্মিনাল",
    "রূপাতলী বাস টার্মিনাল",
    "Barishal",
    "Barishal launch schedule",
    "Barishal doctor list",
    "Barishal to Kuakata",
  ],
  // Each page sets its own canonical, og:url and image via pageMetadata() in src/lib/seo.ts.
  // These defaults only cover pages that don't (404, search, admin).
  openGraph: {
    type: "website",
    siteName: SITE_NAME_BN,
    locale: "bn_BD",
    title: SITE_NAME_BN,
    description: SITE_DESCRIPTION_BN,
    images: [{ url: DEFAULT_OG_IMAGE, ...OG_SIZE, alt: SITE_NAME_BN, type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME_BN,
    description: SITE_DESCRIPTION_BN,
    images: [DEFAULT_OG_IMAGE],
  },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  formatDetection: { telephone: true },
};

export const viewport: Viewport = {
  themeColor: "#0A5C45",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME_BN,
      alternateName: SITE_NAME_EN,
      inLanguage: ["bn-BD", "en"],
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/search?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE_NAME_BN,
      alternateName: SITE_NAME_EN,
      url: SITE_URL,
      logo: `${SITE_URL}/icons/icon-512.png`,
      email: CONTACT_EMAIL,
      areaServed: { "@type": "AdministrativeArea", name: "Barishal Division, Bangladesh" },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={anek.variable}>
      <body className="flex min-h-screen flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <ReduxProvider>
          <LocaleProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-white"
            >
              মূল বিষয়ে যান
            </a>
            <ErrorBoundary>
              <Navbar />
              <main id="main" className="flex-1">
                {children}
              </main>
              <SiteFooter />
            </ErrorBoundary>
            <Toaster position="top-center" toastOptions={{ style: { fontFamily: "var(--font-anek)" } }} />
          </LocaleProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
