import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import AboutUs from "@/components/about/AboutUs";
import { CONTACT_EMAIL, SITE_NAME_BN, SITE_NAME_EN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "আমাদের সম্পর্কে — বরিশাল কমিউনিটি কেন ও কীভাবে",
  description:
    "বরিশাল কমিউনিটি বরিশাল বিভাগের প্রতিদিনের তথ্যবোর্ড: লঞ্চ, বাস, ডাক্তার, রক্তদাতা, সেবা ও চাকরির তথ্য এক জায়গায়, উৎসসহ, বিনামূল্যে। আমাদের উদ্দেশ্য, নীতি ও যোগাযোগ।",
  path: "/about",
  image: "/og/about.png",
});

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  url: `${SITE_URL}/about`,
  name: "আমাদের সম্পর্কে",
  inLanguage: "bn",
  about: { "@id": `${SITE_URL}/#org` },
  mainEntity: {
    "@type": "Organization",
    "@id": `${SITE_URL}/#org`,
    name: SITE_NAME_BN,
    alternateName: SITE_NAME_EN,
    email: CONTACT_EMAIL,
  },
};

export default function AboutPage() {
  return (
    <div className="container py-5 sm:py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <AboutUs />
    </div>
  );
}
