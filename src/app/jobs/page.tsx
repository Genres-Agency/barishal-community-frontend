import type { Metadata } from "next";
import { JOBS_SEO, hubMetadata } from "@/lib/seo";
import JobsHub from "@/components/jobs/JobsHub";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ tab?: string }> }): Promise<Metadata> {
  const { tab } = await searchParams;
  return hubMetadata(JOBS_SEO, tab);
}

export default async function JobsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return (
    <div className="container py-5 sm:py-8">
      <JobsHub initialTab={tab || "all"} />
    </div>
  );
}
