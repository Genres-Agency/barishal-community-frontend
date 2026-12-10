import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import BarishalHistory from "@/components/about/BarishalHistory";
import { SITE_URL } from "@/lib/site";
import { INTRO, SOURCES } from "@/lib/barishal-history";

export const metadata: Metadata = pageMetadata({
  title: "বরিশালের ইতিহাস ও পরিচিতি — চন্দ্রদ্বীপ থেকে আজকের বরিশাল",
  description:
    "বরিশালের ইতিহাস: চন্দ্রদ্বীপ ও বাকলা, বাকেরগঞ্জ জেলা, পৌরসভা থেকে সিটি কর্পোরেশন, মুক্তিযুদ্ধ, নদী, মানুষ ও সংস্কৃতি। সূত্রসহ।",
  keywords: ["বরিশালের ইতিহাস", "বরিশাল পরিচিতি", "চন্দ্রদ্বীপ", "বাকলা", "বাকেরগঞ্জ", "প্রাচ্যের ভেনিস", "History of Barishal", "Barisal history"],
  path: "/barishal",
  image: "/og/barishal.png",
});

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "বরিশালের ইতিহাস ও পরিচিতি",
  alternativeHeadline: "History of Barishal",
  description: INTRO.bn,
  inLanguage: "bn",
  url: `${SITE_URL}/barishal`,
  image: `${SITE_URL}/places/kirtankhola.jpg`,
  about: { "@type": "City", name: "Barishal", alternateName: ["বরিশাল", "Barisal"], containedInPlace: { "@type": "Country", name: "Bangladesh" } },
  citation: Object.values(SOURCES).map((s) => s.url),
};

export default function BarishalPage() {
  return (
    <div className="container py-5 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <BarishalHistory />
    </div>
  );
}
