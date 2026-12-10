import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LegalDocument from "@/components/legal/LegalDocument";
import { PRIVACY } from "@/lib/legal";

export const metadata: Metadata = pageMetadata({
  title: "গোপনীয়তা নীতি",
  description:
    "বরিশাল কমিউনিটি কী তথ্য নেয়, কেন নেয়, কোন তথ্য প্রকাশ হয় এবং আপনার তথ্য দেখা, সংশোধন বা মুছে ফেলার উপায়।",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="container py-5 sm:py-8">
      <LegalDocument doc={PRIVACY} icon="privacy" />
    </div>
  );
}
