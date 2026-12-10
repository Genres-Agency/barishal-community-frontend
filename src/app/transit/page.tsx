import type { Metadata } from "next";
import TransitHub from "@/components/transit/TransitHub";

export const metadata: Metadata = {
  title: "লঞ্চ ও বাস কাউন্টারের নম্বর, অনলাইন টিকিট — বরিশাল যাতায়াত",
  description:
    "বরিশালের লঞ্চ ও বাস কোম্পানির কাউন্টার নম্বর, নথুল্লাবাদ ও রূপাতলী টার্মিনাল, অনলাইন টিকিটের লিংক, শহরের ইজি-বাইক ভাড়া এবং বরিশাল থেকে কুয়াকাটা যাওয়ার নির্দেশিকা।",
  keywords: [
    "বরিশাল লঞ্চ কাউন্টার নম্বর",
    "বরিশাল বাস কাউন্টার নম্বর",
    "বরিশাল লঞ্চ টিকিট",
    "ঢাকা বরিশাল লঞ্চ ভাড়া",
    "নথুল্লাবাদ বাস টার্মিনাল",
    "রূপাতলী বাস টার্মিনাল",
    "বরিশাল ইজি-বাইক ভাড়া",
    "বরিশাল থেকে কুয়াকাটা",
    "Barishal launch counter",
    "Barishal to Kuakata bus",
  ],
  alternates: { canonical: "/transit" },
};

export default async function TransitPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return (
    <div className="container py-5 sm:py-8">
      <TransitHub initialTab={tab || "launches"} />
    </div>
  );
}
