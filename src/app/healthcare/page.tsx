import type { Metadata } from "next";
import { HEALTHCARE_SEO, hubMetadata } from "@/lib/seo";
import HealthcareHub from "@/components/healthcare/HealthcareHub";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ tab?: string }> }): Promise<Metadata> {
  const { tab } = await searchParams;
  return hubMetadata(HEALTHCARE_SEO, tab);
}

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
