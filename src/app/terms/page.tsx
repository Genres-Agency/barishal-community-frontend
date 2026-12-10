import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LegalDocument from "@/components/legal/LegalDocument";
import { TERMS } from "@/lib/legal";

export const metadata: Metadata = pageMetadata({
  title: "শর্তাবলি",
  description:
    "বরিশাল কমিউনিটি ব্যবহারের শর্ত: তথ্যের সঠিকতা, সিরিয়াল ও রক্তদান, চাকরির বিজ্ঞাপন, স্পনসর করা তালিকা ও সাইট ব্যবহারের নিয়ম।",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="container py-5 sm:py-8">
      <LegalDocument doc={TERMS} icon="terms" />
    </div>
  );
}
