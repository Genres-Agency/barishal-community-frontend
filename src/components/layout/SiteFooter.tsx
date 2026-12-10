"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import Wordmark from "@/components/brand/Wordmark";
import { BadgeCheck } from "lucide-react";

export default function SiteFooter() {
  const { locale } = useLocale();
  const bn = locale === "bn";

  const groups = [
    {
      title: bn ? "যাতায়াত" : "Transit",
      links: [
        { href: "/transit?tab=launches", label: bn ? "ঢাকা-বরিশাল লঞ্চের সময়সূচি" : "Dhaka–Barishal launch schedule" },
        { href: "/transit?tab=buses", label: bn ? "নথুল্লাবাদ ও রূপাতলী বাস" : "Nathullabad & Rupatali buses" },
        { href: "/transit?tab=easybike", label: bn ? "ইজি-বাইক ভাড়া তালিকা" : "Easy-bike fare list" },
        { href: "/transit?tab=kuakata", label: bn ? "বরিশাল থেকে কুয়াকাটা" : "Barishal to Kuakata" },
      ],
    },
    {
      title: bn ? "স্বাস্থ্য" : "Health",
      links: [
        { href: "/healthcare?tab=doctors", label: bn ? "বিশেষজ্ঞ ডাক্তারের চেম্বার" : "Specialist doctor chambers" },
        { href: "/healthcare?tab=sbmch", label: bn ? "শের-ই-বাংলা মেডিকেল (SBMCH)" : "SBMCH hospital guide" },
        { href: "/healthcare?tab=diagnostics", label: bn ? "পরীক্ষার খরচ" : "Diagnostic test prices" },
        { href: "/healthcare?tab=blood", label: bn ? "রক্তদাতা খুঁজুন" : "Find a blood donor" },
      ],
    },
    {
      title: bn ? "সেবা ও নোটিশ" : "Services & notices",
      links: [
        { href: "/services?tab=providers", label: bn ? "ইলেকট্রিশিয়ান, প্লাম্বার, মিস্ত্রি" : "Electricians, plumbers, trades" },
        { href: "/services?tab=merchants", label: bn ? "ঐতিহ্যবাহী দোকান ও মোকাম" : "Heritage shops & markets" },
        { href: "/services?tab=notices", label: bn ? "সরকারি নোটিশবোর্ড" : "Official noticeboard" },
        { href: "/jobs", label: bn ? "বরিশালের চাকরি" : "Jobs in Barishal" },
        { href: "/jobs/post", label: bn ? "চাকরির বিজ্ঞাপন দিন" : "Post a job" },
        { href: "/barishal", label: bn ? "বরিশালের ইতিহাস ও পরিচিতি" : "History of Barishal" },
        { href: "/advertise", label: bn ? "বিজ্ঞাপন দিন" : "Advertise with us" },
      ],
    },
  ];

  return (
    <footer className="mt-16 border-t border-line bg-paper-wash pb-20 md:pb-0">
      <div className="container grid gap-10 py-12 md:grid-cols-[1.2fr_2fr]">
        <div className="max-w-sm">
          <Wordmark locale={locale} />
          <p className="mt-4 text-sm text-ink-soft">
            {bn
              ? "বরিশাল বিভাগের প্রতিদিনের তথ্যবোর্ড। প্রতিটি তথ্যের উৎস দেখানো থাকে, আর প্রতিটি তালিকা থেকে সরাসরি কল করা যায়।"
              : "A daily information board for Barishal Division. Every entry shows its source and calls the counter directly."}
          </p>
          <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-ink-mute">
            <BadgeCheck className="h-4 w-4 text-brand" aria-hidden />
            {bn ? "যাত্রার আগে কাউন্টারে ফোন করে নিশ্চিত করুন।" : "Confirm with the counter before you travel."}
          </p>
        </div>

        <nav aria-label={bn ? "সাইট লিংক" : "Site links"} className="grid gap-8 sm:grid-cols-3">
          {groups.map((g) => (
            <div key={g.title}>
              <h2 className="lettering-semi mb-3 text-lg text-ink">{g.title}</h2>
              <ul className="space-y-2">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-ink-soft hover:text-brand hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container flex flex-wrap items-center justify-between gap-2 py-4 text-xs text-ink-mute">
          <span>© {new Date().getFullYear()} {bn ? "বরিশাল কমিউনিটি" : "Barishal Community"}</span>
          <nav aria-label={bn ? "সাইট সম্পর্কে" : "About the site"} className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <Link href="/about" className="hover:text-ink">
              {bn ? "আমাদের সম্পর্কে" : "About us"}
            </Link>
            <Link href="/privacy" className="hover:text-ink">
              {bn ? "গোপনীয়তা নীতি" : "Privacy policy"}
            </Link>
            <Link href="/terms" className="hover:text-ink">
              {bn ? "শর্তাবলি" : "Terms"}
            </Link>
            <Link href="/services?tab=notices" className="hover:text-ink">
              {bn ? "ভুল তথ্য পেলে জানান" : "Report incorrect information"}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
