import type { Metadata } from "next";
import { SERVICES_SEO, hubMetadata } from "@/lib/seo";
import ServicesHub from "@/components/services/ServicesHub";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ tab?: string }> }): Promise<Metadata> {
  const { tab } = await searchParams;
  return hubMetadata(SERVICES_SEO, tab);
}

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return (
    <div className="container py-5 sm:py-8">
      <ServicesHub initialTab={tab || "providers"} />
    </div>
  );
}
