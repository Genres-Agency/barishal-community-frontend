import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import AdvertiseHub from "@/components/sponsored/AdvertiseHub";

export const metadata: Metadata = pageMetadata({
  title: "বিজ্ঞাপন দিন — বরিশালের ডাক্তার, দোকান ও সেবার তালিকায়",
  description:
    "বরিশাল কমিউনিটিতে আপনার চেম্বার, ডায়াগনস্টিক সেন্টার, দোকান বা সেবার বিজ্ঞাপন দিন। বিকাশে পেমেন্ট, মাসিক কল রিপোর্ট।",
  path: "/advertise",
  image: "/og/advertise.png",
});

export default async function AdvertisePage({ searchParams }: { searchParams: Promise<{ placement?: string }> }) {
  const { placement } = await searchParams;
  return (
    <div className="container py-5 sm:py-8">
      <AdvertiseHub initialPlacement={placement} />
    </div>
  );
}
