import type { Metadata } from "next";
import TodayBoard from "@/components/home/TodayBoard";
import { SITE_DESCRIPTION_BN, SITE_URL } from "@/lib/site";
import { PLACES } from "@/lib/places";

export const metadata: Metadata = {
  title: { absolute: "বরিশাল কমিউনিটি | আজকের লঞ্চ, বাস, ডাক্তার ও জরুরি তথ্য" },
  description: SITE_DESCRIPTION_BN,
  alternates: { canonical: "/" },
};

const placesJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "বরিশালে ঘুরে আসুন — Places to visit in Barishal",
  url: `${SITE_URL}/#places-title`,
  itemListElement: PLACES.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "TouristAttraction",
      name: p.nameBn,
      alternateName: p.nameEn,
      description: p.aboutBn,
      image: `${SITE_URL}${p.image.src}`,
      address: { "@type": "PostalAddress", addressLocality: p.areaEn, addressCountry: "BD" },
      hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapQuery)}`,
    },
  })),
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placesJsonLd) }} />
      <TodayBoard />
    </>
  );
}
