"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Bus,
  Code2,
  HeartHandshake,
  Megaphone,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { PageBoard, SectionHead } from "@/components/sign";
import { ContactCard } from "@/components/legal/LegalDocument";
import { useLocale } from "@/lib/i18n";
import type { L } from "@/lib/legal";

const SECTIONS: { href: string; icon: LucideIcon; title: L; body: L }[] = [
  {
    href: "/transit",
    icon: Bus,
    title: { bn: "যাতায়াত", en: "Transit" },
    body: { bn: "লঞ্চ ও বাস কাউন্টারের নম্বর, অনলাইন টিকিট, ইজি-বাইক ভাড়া, কুয়াকাটা যাত্রা।", en: "Launch and bus counter numbers, online tickets, easy-bike fares, the Kuakata trip." },
  },
  {
    href: "/healthcare",
    icon: Stethoscope,
    title: { bn: "স্বাস্থ্যসেবা", en: "Healthcare" },
    body: { bn: "ডাক্তারের চেম্বার ও সিরিয়াল, SBMCH, পরীক্ষার খরচ, রক্তদাতা।", en: "Doctor chambers and serials, SBMCH, test prices, blood donors." },
  },
  {
    href: "/services",
    icon: Wrench,
    title: { bn: "সেবা ও নোটিশ", en: "Services & notices" },
    body: { bn: "মিস্ত্রি ও কারিগর, ঐতিহ্যবাহী দোকান, সরকারি দপ্তরের নোটিশ।", en: "Tradespeople, heritage shops, notices from public offices." },
  },
  {
    href: "/jobs",
    icon: Briefcase,
    title: { bn: "চাকরি", en: "Jobs" },
    body: { bn: "সরকারি নিয়োগ বিজ্ঞপ্তি ও স্থানীয় চাকরি, বিনামূল্যে পোস্ট করার সুযোগসহ।", en: "Government circulars and local jobs, with free posting for employers." },
  },
  {
    href: "/barishal",
    icon: BookOpen,
    title: { bn: "বরিশাল পরিচিতি", en: "About Barishal" },
    body: { bn: "চন্দ্রদ্বীপ থেকে আজকের বরিশাল: ইতিহাস, নদী, মানুষ ও সংস্কৃতি।", en: "From Chandradwip to today: history, rivers, people and culture." },
  },
];

const PRINCIPLES: { icon: LucideIcon; title: L; body: L }[] = [
  {
    icon: BadgeCheck,
    title: { bn: "উৎস দেখাই", en: "We show the source" },
    body: { bn: "প্রতিটি তথ্য কোথা থেকে এসেছে, তা লেখা থাকে।", en: "Every entry says where it came from." },
  },
  {
    icon: PhoneCall,
    title: { bn: "সরাসরি কল", en: "Call directly" },
    body: { bn: "তালিকা থেকে এক চাপেই কাউন্টার বা চেম্বারে ফোন। মাঝে কোনো দালাল নেই।", en: "One tap calls the counter or chamber. No middleman in between." },
  },
  {
    icon: HeartHandshake,
    title: { bn: "সবার জন্য বিনামূল্যে", en: "Free for everyone" },
    body: { bn: "তথ্য দেখা, সিরিয়ালের অনুরোধ, রক্তদাতা খোঁজা বা চাকরি পোস্ট করা, সবই বিনামূল্যে।", en: "Reading, serial requests, finding donors and posting jobs are all free." },
  },
  {
    icon: Megaphone,
    title: { bn: "বিজ্ঞাপন আলাদা করে চিহ্নিত", en: "Ads are clearly marked" },
    body: { bn: "সাইট চলে স্পনসর করা তালিকার আয়ে, আর সেগুলো সবসময় আলাদাভাবে চিহ্নিত থাকে।", en: "Sponsored listings pay for the site, and they are always labelled." },
  },
  {
    icon: ShieldCheck,
    title: { bn: "আপনার তথ্য নিরাপদ", en: "Your data stays yours" },
    body: { bn: "আমরা কোনো তথ্য বিক্রি করি না, বিজ্ঞাপনের ট্র্যাকারও ব্যবহার করি না।", en: "We don't sell information and don't use advertising trackers." },
  },
  {
    icon: Users,
    title: { bn: "সবাই মিলে ঠিক রাখি", en: "Kept right together" },
    body: { bn: "ভুল চোখে পড়লে জানান, আমরা দ্রুত ঠিক করি।", en: "Spot a mistake? Tell us and we fix it quickly." },
  },
];

export default function AboutUs() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const t = (v: L) => (bn ? v.bn : v.en);

  return (
    <div className="space-y-10">
      <PageBoard
        icon={Users}
        title={bn ? "আমাদের সম্পর্কে" : "About us"}
        subtitle={
          bn
            ? "বরিশাল কমিউনিটি বরিশাল বিভাগের প্রতিদিনের তথ্যবোর্ড: দরকারি তথ্য, এক জায়গায়, বাংলায়, মোবাইলে সহজে।"
            : "Barishal Community is a daily information board for Barishal Division: the information you need, in one place, in Bangla, easy on a phone."
        }
      />

      <section aria-labelledby="why-title" className="max-w-[70ch] space-y-3 text-ink-soft sm:text-lg">
        <h2 id="why-title" className="lettering-semi text-2xl text-ink sm:text-3xl">
          {bn ? "কেন এই সাইট" : "Why we built it"}
        </h2>
        <p>
          {bn
            ? "আজ রাতের লঞ্চ কখন ছাড়বে, কোন কাউন্টারের নম্বর কী, কোন ডাক্তার কবে কোন চেম্বারে বসেন, জরুরি রক্ত কোথায় পাওয়া যাবে: বরিশালে প্রতিদিনের এই তথ্যগুলো ছড়িয়ে আছে ফেসবুক পোস্ট, দেয়ালের পোস্টার আর মুখের কথায়। দরকারের সময় খুঁজে পাওয়া কঠিন, আর পাওয়া গেলেও পুরোনো কি না বোঝা যায় না।"
            : "When does tonight's launch leave? What's the counter's number? Which doctor sits in which chamber, and when? Where can you find blood in an emergency? In Barishal, these everyday answers are scattered across Facebook posts, wall posters and word of mouth. They're hard to find when you need them, and you can't tell if they're out of date."}
        </p>
        <p>
          {bn
            ? "বরিশাল কমিউনিটি এই তথ্যগুলো এক জায়গায় আনে, উৎসসহ, যাতে যে কেউ মোবাইল থেকে কয়েক সেকেন্ডে খুঁজে নিয়ে সরাসরি ফোন করতে পারেন।"
            : "Barishal Community brings them together in one place, with sources, so anyone can find what they need on a phone in seconds and call directly."}
        </p>
      </section>

      <section aria-labelledby="find-title">
        <SectionHead id="find-title" title={bn ? "এখানে যা পাবেন" : "What you'll find"} />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                className="group flex h-full flex-col rounded-md border border-line bg-paper p-4 transition-colors hover:border-brand"
              >
                <s.icon className="mb-2 h-6 w-6 text-brand" aria-hidden />
                <span className="lettering-semi flex items-center gap-1 text-lg text-ink group-hover:text-brand">
                  {t(s.title)}
                  <ArrowRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                </span>
                <span className="mt-1 text-sm text-ink-soft">{t(s.body)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="principles-title">
        <SectionHead id="principles-title" title={bn ? "আমাদের নীতি" : "How we work"} />
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <li key={p.title.en} className="flex gap-3">
              <p.icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
              <div>
                <h3 className="font-semibold text-ink">{t(p.title)}</h3>
                <p className="mt-0.5 text-sm text-ink-soft">{t(p.body)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dev-title" className="space-y-3">
        <h2 id="dev-title" className="lettering-semi flex items-center gap-2 text-2xl text-ink sm:text-3xl">
          <Code2 className="h-6 w-6 text-brand" aria-hidden />
          {bn ? "ডেভেলপারের সাথে পরিচিত হোন" : "Meet the developer"}
        </h2>
        <ContactCard
          title={{ bn: "কথা বলতে চান?", en: "Want to get in touch?" }}
          body={{
            bn: "পরামর্শ, ভুল তথ্যের খবর, কোনো সমস্যা, আপনার প্রতিষ্ঠানের তথ্য যোগ করা বা একসাথে কাজ করার আগ্রহ থাকলে সরাসরি ডেভেলপারকে ইমেইল করুন।",
            en: "Suggestions, corrections, a bug, adding your organisation's details, or interested in working together? Email the developer directly.",
          }}
        />
      </section>

      <p className="text-sm text-ink-mute">
        <Link href="/privacy" className="hover:text-brand hover:underline">
          {bn ? "গোপনীয়তা নীতি" : "Privacy policy"}
        </Link>
        {" · "}
        <Link href="/terms" className="hover:text-brand hover:underline">
          {bn ? "শর্তাবলি" : "Terms and conditions"}
        </Link>
      </p>
    </div>
  );
}
