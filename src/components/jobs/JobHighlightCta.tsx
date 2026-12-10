"use client";

import Link from "next/link";
import { ArrowRight, Home, ListOrdered, MessageCircle, Star } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { telHref } from "@/lib/site";
import { useGetAdInfoQuery } from "@/redux/features/sponsored/sponsoredApi";

/**
 * For employers: the paid highlight. A price board (marigold numerals on green, per the
 * signboard rules) beside what they get and how payment works. Sits under the job list
 * so people looking for work never have to scroll past it.
 */
export default function JobHighlightCta() {
  const { locale, toBnDigits, formatCurrency } = useLocale();
  const bn = locale === "bn";
  const { data: info } = useGetAdInfoQuery();
  const price = info?.jobHighlightPrice;
  const contact = info?.whatsappNumber || "";

  const perks = [
    { icon: ListOrdered, text: bn ? "চাকরির তালিকার একদম ওপরে, শেষ তারিখ পর্যন্ত" : "Pinned to the top of the job list until the deadline" },
    { icon: Star, text: bn ? "আলাদা রঙে, ‘বিজ্ঞাপিত’ চিহ্নসহ, যাতে চোখে পড়ে" : "Set apart in colour and marked ‘Featured’ so it stands out" },
    { icon: Home, text: bn ? "হোম পেজের চাকরির তালিকাতেও সবার আগে" : "First in the jobs block on the home page too" },
  ];

  const steps = [
    bn ? "ফর্মে চাকরির তথ্য দিন, ‘হাইলাইট’ বেছে নিন" : "Fill in the job form and tick ‘highlight’",
    bn ? "আমরা ফোন করে তথ্য যাচাই করব" : "We call you to check the details",
    info?.bkashNumber
      ? bn
        ? `বিকাশে ${toBnDigits(info.bkashNumber)} নম্বরে টাকা পাঠিয়ে TrxID জানান`
        : `Send the fee by bKash to ${info.bkashNumber} and tell us the TrxID`
      : bn
        ? "বিকাশে টাকা পাঠিয়ে TrxID জানান (নম্বর ফোনে জানানো হবে)"
        : "Pay by bKash and tell us the TrxID (number given on the call)",
  ];

  return (
    <section aria-labelledby="highlight-title" className="grid overflow-hidden rounded-md border border-line lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="p-5 sm:p-7">
        <h2 id="highlight-title" className="lettering text-[1.75rem] leading-tight text-ink sm:text-4xl">
          {bn ? "আপনার চাকরির বিজ্ঞাপন সবার আগে দেখান" : "Put your vacancy in front of everyone"}
        </h2>
        <p className="mt-2 max-w-[60ch] text-ink-soft">
          {bn
            ? "বরিশালে কর্মী খুঁজছেন? পোস্ট করা বিনামূল্যে। দ্রুত লোক পেতে চাইলে পোস্টটি হাইলাইট করুন।"
            : "Hiring in Barishal? Posting is free. To fill the role faster, highlight your post."}
        </p>

        <ul className="mt-5 space-y-3">
          {perks.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
              <span className="font-semibold text-ink">{text}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/jobs/post?highlight=1" className="btn-primary">
            {bn ? "হাইলাইটসহ চাকরি পোস্ট করুন" : "Post a highlighted job"}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          {contact && (
            <a href={telHref(contact)} className="btn-quiet">
              <MessageCircle className="h-4 w-4" aria-hidden />
              {bn ? "আগে কথা বলুন" : "Talk to us first"}
            </a>
          )}
        </div>
      </div>

      {/* Price board */}
      <div className="board m-3 flex flex-col px-5 py-6 sm:px-7 lg:m-3 lg:ml-0">
        <p className="text-sm text-white/85">{bn ? "প্রতি পোস্ট" : "Per post"}</p>
        <p className="lettering tabular text-5xl text-marigold" aria-live="polite">
          {price === undefined ? "—" : formatCurrency(price)}
        </p>
        <p className="mt-1 text-sm text-white/85">{bn ? "শেষ তারিখ পর্যন্ত, কোনো মাসিক খরচ নেই" : "Until the deadline. No monthly fee."}</p>

        <ol className="mt-5 space-y-3 border-t border-white/25 pt-4">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm text-white">
              <span className="lettering tabular w-5 shrink-0 text-lg leading-none text-marigold">{bn ? toBnDigits(i + 1) : i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
