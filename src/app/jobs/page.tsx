import type { Metadata } from "next";
import JobsHub from "@/components/jobs/JobsHub";

export const metadata: Metadata = {
  title: "বরিশালের চাকরি — সরকারি নিয়োগ বিজ্ঞপ্তি ও স্থানীয় চাকরি",
  description:
    "বরিশালের সরকারি নিয়োগ বিজ্ঞপ্তি ও বেসরকারি চাকরি এক জায়গায়, আবেদনের শেষ তারিখসহ। প্রতিটি পোস্ট যাচাই করা। নিজের প্রতিষ্ঠানের চাকরি বিনামূল্যে পোস্ট করুন।",
  keywords: ["বরিশাল চাকরি", "বরিশাল নিয়োগ বিজ্ঞপ্তি", "বরিশাল সরকারি চাকরি", "Barishal job", "Barishal job circular"],
  alternates: { canonical: "/jobs" },
};

export default async function JobsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return (
    <div className="container py-5 sm:py-8">
      <JobsHub initialTab={tab || "all"} />
    </div>
  );
}
