import type { Metadata } from "next";
import SearchResults from "@/components/search/SearchResults";

export const metadata: Metadata = {
  title: "অনুসন্ধান",
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return (
    <div className="container max-w-4xl py-5 sm:py-8">
      <SearchResults initialQuery={q ?? ""} />
    </div>
  );
}
