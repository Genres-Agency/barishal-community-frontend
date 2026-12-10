import type { Metadata } from "next";
import HealthcareHub from "@/components/healthcare/HealthcareHub";

export const metadata: Metadata = {
  title: "ডাক্তারের চেম্বার, সিরিয়াল ও SBMCH — বরিশাল স্বাস্থ্যসেবা",
  description:
    "বরিশালের বিশেষজ্ঞ ডাক্তারদের চেম্বার, রোগী দেখার সময় ও ফি, অনলাইনে সিরিয়াল, শের-ই-বাংলা মেডিকেল কলেজ হাসপাতালের জরুরি ও আউটডোর তথ্য, পরীক্ষার খরচ এবং রক্তদাতা।",
  keywords: [
    "বরিশাল ডাক্তার চেম্বার",
    "বরিশাল ডাক্তার সিরিয়াল",
    "শের-ই-বাংলা মেডিকেল কলেজ হাসপাতাল",
    "SBMCH Barishal",
    "বরিশাল রক্তদাতা",
    "Barishal doctor list",
    "Barishal diagnostic test price",
  ],
  alternates: { canonical: "/healthcare" },
};

export default async function HealthcarePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; specialty?: string }>;
}) {
  const { tab, specialty } = await searchParams;
  const spec = specialty ? parseInt(specialty, 10) : null;
  return (
    <div className="container py-5 sm:py-8">
      <HealthcareHub initialTab={tab || "doctors"} initialSpecialty={Number.isFinite(spec) ? spec : null} />
    </div>
  );
}
