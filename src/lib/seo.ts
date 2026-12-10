import type { Metadata } from "next";
import { SITE_NAME_BN } from "@/lib/site";

/**
 * Share-preview images live in public/og and are made by `pnpm og:generate`
 * (scripts/generate-og-images.mjs). They are 1200×630 PNGs.
 */
export const OG_SIZE = { width: 1200, height: 630 } as const;
export const DEFAULT_OG_IMAGE = "/og/default.png";

const ogImage = (url: string, alt: string) => ({ url, ...OG_SIZE, alt, type: "image/png" });

type PageSeo = {
  /** The page's own title; the layout adds "| বরিশাল কমিউনিটি" in the browser tab. */
  title: string;
  description: string;
  /** Path with an optional query, e.g. "/transit?tab=buses". Used for canonical and og:url. */
  path: string;
  /** A file under /og/, defaults to the site-wide card. */
  image?: string;
  keywords?: string[];
  /** Use `{ absolute }` semantics for the browser title (the home page). */
  absoluteTitle?: boolean;
};

/**
 * Full metadata for one page. Next replaces (not merges) `openGraph` and `twitter`
 * from the layout as soon as a page sets them, so each page sets all of it here.
 */
export function pageMetadata({ title, description, path, image = DEFAULT_OG_IMAGE, keywords, absoluteTitle }: PageSeo): Metadata {
  const images = [ogImage(image, title)];
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME_BN,
      locale: "bn_BD",
      title,
      description,
      url: path,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/* ------------------------------------------------------------------ */
/* Tabbed hubs: each tab is its own crawlable URL (?tab=…), so each   */
/* non-default tab gets its own title, description and canonical.     */
/* ------------------------------------------------------------------ */

type TabSeo = { title: string; description: string };

export type HubSeo = PageSeo & {
  /** The tab shown when there is no ?tab=; it canonicalises to the bare path. */
  defaultTab: string;
  tabs: Record<string, TabSeo>;
};

export function hubMetadata(hub: HubSeo, tab?: string): Metadata {
  const t = tab && tab !== hub.defaultTab ? hub.tabs[tab] : undefined;
  if (!t) return pageMetadata(hub);
  return pageMetadata({ ...hub, ...t, path: `${hub.path}?tab=${tab}` });
}

/** Every indexable tab URL of a hub, for the sitemap. */
export const hubTabPaths = (hub: HubSeo) => Object.keys(hub.tabs).map((tab) => `${hub.path}?tab=${tab}`);

export const TRANSIT_SEO: HubSeo = {
  path: "/transit",
  image: "/og/transit.png",
  defaultTab: "launches",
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
  tabs: {
    buses: {
      title: "বরিশালের বাস কাউন্টার নম্বর — নথুল্লাবাদ ও রূপাতলী টার্মিনাল",
      description:
        "নথুল্লাবাদ ও রূপাতলী বাস টার্মিনাল থেকে ঢাকা, খুলনা, কুয়াকাটা ও অন্যান্য রুটের বাস কোম্পানির কাউন্টার নম্বর এবং অনলাইন টিকিটের লিংক।",
    },
    easybike: {
      title: "বরিশাল শহরের ইজি-বাইক ভাড়ার তালিকা",
      description: "বরিশাল শহরের প্রধান রুটে ইজি-বাইক ও অটোরিকশার ভাড়া। ওঠার আগে ন্যায্য ভাড়া জেনে নিন।",
    },
    kuakata: {
      title: "বরিশাল থেকে কুয়াকাটা যাওয়ার উপায় — বাস, সময় ও খরচ",
      description: "বরিশাল থেকে কুয়াকাটা যাওয়ার বাস, কোথা থেকে ছাড়ে, কত সময় লাগে, ভাড়া কত এবং ভ্রমণের দরকারি টিপস।",
    },
  },
};

export const HEALTHCARE_SEO: HubSeo = {
  path: "/healthcare",
  image: "/og/healthcare.png",
  defaultTab: "doctors",
  title: "ডাক্তারের চেম্বার, সিরিয়াল ও SBMCH — বরিশাল স্বাস্থ্যসেবা",
  description:
    "বরিশালের বিশেষজ্ঞ ডাক্তারদের চেম্বার, রোগী দেখার সময় ও ফি, অনলাইনে সিরিয়াল, শের-ই-বাংলা মেডিকেল কলেজ হাসপাতালের জরুরি ও আউটডোর তথ্য, পরীক্ষার খরচ এবং রক্তদাতা।",
  keywords: [
    "বরিশাল ডাক্তার চেম্বার",
    "বরিশাল ডাক্তার সিরিয়াল",
    "শের-ই-বাংলা মেডিকেল কলেজ হাসপাতাল",
    "SBMCH Barishal",
    "বরিশাল রক্তদাতা",
    "Barishal doctor list",
    "Barishal diagnostic test price",
  ],
  tabs: {
    sbmch: {
      title: "শের-ই-বাংলা মেডিকেল কলেজ হাসপাতাল (SBMCH) — জরুরি বিভাগ ও আউটডোর",
      description:
        "শের-ই-বাংলা মেডিকেল কলেজ হাসপাতাল, বরিশালের জরুরি বিভাগের নম্বর, আউটডোরের সময়, টিকিট ও বিভাগভিত্তিক তথ্য।",
    },
    diagnostics: {
      title: "বরিশালে পরীক্ষার খরচ — ডায়াগনস্টিক সেন্টারের দাম তুলনা",
      description: "বরিশালের ডায়াগনস্টিক সেন্টারগুলোতে রক্ত পরীক্ষা, এক্স-রে, আলট্রাসনোসহ সাধারণ পরীক্ষার খরচ এক জায়গায়।",
    },
    blood: {
      title: "বরিশালের রক্তদাতা — গ্রুপ অনুযায়ী খুঁজুন",
      description: "বরিশালে জরুরি রক্তের প্রয়োজনে রক্তের গ্রুপ ও এলাকা অনুযায়ী স্বেচ্ছায় রক্তদাতা খুঁজুন, অথবা নিজে রক্তদাতা হিসেবে যুক্ত হোন।",
    },
  },
};

export const SERVICES_SEO: HubSeo = {
  path: "/services",
  image: "/og/services.png",
  defaultTab: "providers",
  title: "মিস্ত্রি, দোকান ও নোটিশবোর্ড — বরিশাল স্থানীয় সেবা",
  description:
    "বরিশালের যাচাই করা ইলেকট্রিশিয়ান, প্লাম্বার, এসি মিস্ত্রি; ঐতিহ্যবাহী মিষ্টির দোকান ও পোর্ট রোডের ইলিশ মোকাম; বিআইডব্লিউটিএ ও সিটি কর্পোরেশনের নোটিশ।",
  keywords: [
    "বরিশাল ইলেকট্রিশিয়ান",
    "বরিশাল প্লাম্বার",
    "বরিশাল নোটিশবোর্ড",
    "পোর্ট রোড ইলিশ মোকাম",
    "BIWTA Barishal notice",
    "Barishal local services",
  ],
  tabs: {
    merchants: {
      title: "বরিশালের ঐতিহ্যবাহী দোকান ও মোকাম — মিষ্টি, ইলিশ ও আরও",
      description: "বরিশালের নামকরা মিষ্টির দোকান, পোর্ট রোডের ইলিশ মোকাম ও স্থানীয় বাজারের ঠিকানা ও ফোন নম্বর।",
    },
    notices: {
      title: "বরিশাল নোটিশবোর্ড — বিআইডব্লিউটিএ, সিটি কর্পোরেশন ও প্রশাসনের নোটিশ",
      description: "বিআইডব্লিউটিএ, বরিশাল সিটি কর্পোরেশন, জেলা প্রশাসন ও বিদ্যুৎ বিভাগের সাম্প্রতিক নোটিশ ও ঘোষণা।",
    },
  },
};

export const JOBS_SEO: HubSeo = {
  path: "/jobs",
  image: "/og/jobs.png",
  defaultTab: "all",
  title: "বরিশালের চাকরি — সরকারি নিয়োগ বিজ্ঞপ্তি ও স্থানীয় চাকরি",
  description:
    "বরিশালের সরকারি নিয়োগ বিজ্ঞপ্তি ও বেসরকারি চাকরি এক জায়গায়, আবেদনের শেষ তারিখসহ। প্রতিটি পোস্ট যাচাই করা। নিজের প্রতিষ্ঠানের চাকরি বিনামূল্যে পোস্ট করুন।",
  keywords: ["বরিশাল চাকরি", "বরিশাল নিয়োগ বিজ্ঞপ্তি", "বরিশাল সরকারি চাকরি", "Barishal job", "Barishal job circular"],
  tabs: {
    government: {
      title: "বরিশালের সরকারি চাকরির নিয়োগ বিজ্ঞপ্তি",
      description: "বরিশাল বিভাগের সরকারি অফিস, হাসপাতাল ও প্রতিষ্ঠানের সাম্প্রতিক নিয়োগ বিজ্ঞপ্তি, আবেদনের শেষ তারিখসহ।",
    },
    private: {
      title: "বরিশালের স্থানীয় ও বেসরকারি চাকরি",
      description: "বরিশালের দোকান, প্রতিষ্ঠান ও অফিসের যাচাই করা বেসরকারি চাকরির খবর, বেতন ও যোগাযোগসহ।",
    },
  },
};
