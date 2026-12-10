import type { Metadata } from "next";
import { TRANSIT_SEO, hubMetadata } from "@/lib/seo";
import TransitHub from "@/components/transit/TransitHub";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ tab?: string }> }): Promise<Metadata> {
  const { tab } = await searchParams;
  return hubMetadata(TRANSIT_SEO, tab);
}

export default async function TransitPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return (
    <div className="container py-5 sm:py-8">
      <TransitHub initialTab={tab || "launches"} />
    </div>
  );
}
