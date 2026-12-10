import type { Metadata } from "next";
import ServicesHub from "@/components/services/ServicesHub";

export const metadata: Metadata = {
  title: "মিস্ত্রি, দোকান ও নোটিশবোর্ড — বরিশাল স্থানীয় সেবা",
  description:
    "বরিশালের যাচাই করা ইলেকট্রিশিয়ান, প্লাম্বার, এসি মিস্ত্রি; ঐতিহ্যবাহী মিষ্টির দোকান ও পোর্ট রোডের ইলিশ মোকাম; বিআইডব্লিউটিএ ও সিটি কর্পোরেশনের নোটিশ।",
  keywords: [
    "বরিশাল ইলেকট্রিশিয়ান",
    "বরিশাল প্লাম্বার",
    "বরিশাল নোটিশবোর্ড",
    "পোর্ট রোড ইলিশ মোকাম",
    "BIWTA Barishal notice",
    "Barishal local services",
  ],
  alternates: { canonical: "/services" },
};

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return (
    <div className="container py-5 sm:py-8">
      <ServicesHub initialTab={tab || "providers"} />
    </div>
  );
}
