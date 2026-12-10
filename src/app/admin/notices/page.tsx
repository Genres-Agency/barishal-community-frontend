import type { Metadata } from "next";
import NoticeReview from "@/components/admin/NoticeReview";

export const metadata: Metadata = {
  title: "ড্যাশবোর্ড",
  robots: { index: false, follow: false },
};

export default async function NoticeReviewPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <NoticeReview initialTab={tab} />;
}
