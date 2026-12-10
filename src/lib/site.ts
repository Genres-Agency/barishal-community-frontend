/**
 * The public site address. Share previews need it to be absolute and public, so if
 * NEXT_PUBLIC_SITE_URL is not set we fall back to Vercel's production domain before localhost.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "http://localhost:3000"
).replace(/\/$/, "");

export const SITE_NAME_BN = "বরিশাল কমিউনিটি";
export const SITE_NAME_EN = "Barishal Community";

export const SITE_DESCRIPTION_BN =
  "বরিশালের প্রতিদিনের তথ্য এক জায়গায়: লঞ্চ ও বাসের সময়সূচি, ইজি-বাইক ভাড়া, ডাক্তারের চেম্বার ও সিরিয়াল, SBMCH জরুরি সেবা, রক্তদাতা, স্থানীয় সেবা ও নোটিশ।";

export const SITE_DESCRIPTION_EN =
  "Barishal's daily information board: launch and bus schedules, easy-bike fares, doctor chambers and serials, SBMCH emergency, blood donors, local services and notices.";

/** Where people reach the developer: about page, privacy and terms. */
export const CONTACT_EMAIL = "mujahid.py@gmail.com";

/** Helplines shown in the persistent strip. Numbers marked `placeholder` must be verified before launch. */
export const HELPLINES = [
  {
    id: "999",
    nameBn: "জাতীয় জরুরি সেবা",
    nameEn: "National Emergency",
    noteBn: "পুলিশ, ফায়ার, অ্যাম্বুলেন্স",
    noteEn: "Police, fire, ambulance",
    phone: "999",
    icon: "siren",
  },
  {
    id: "sbmch",
    nameBn: "শের-ই-বাংলা মেডিকেল (SBMCH) জরুরি বিভাগ",
    nameEn: "SBMCH Emergency",
    noteBn: "২৪/৭ খোলা · বান্দ রোড",
    noteEn: "Open 24/7 · Band Road",
    phone: "01712-000000",
    icon: "hospital",
    placeholder: true,
  },
  {
    id: "ambulance",
    nameBn: "বরিশাল অ্যাম্বুলেন্স সার্ভিস",
    nameEn: "Barishal Ambulance",
    noteBn: "জরুরি অ্যাম্বুলেন্স",
    noteEn: "Emergency ambulance",
    phone: "01711-123456",
    icon: "ambulance",
    placeholder: true,
  },
  {
    id: "police",
    nameBn: "মেট্রোপলিটন পুলিশ কন্ট্রোল রুম",
    nameEn: "Metropolitan Police Control",
    noteBn: "বরিশাল মেট্রোপলিটন পুলিশ",
    noteEn: "Barishal Metropolitan Police",
    phone: "01713-374256",
    icon: "police",
  },
  {
    id: "fire",
    nameBn: "ফায়ার সার্ভিস ও সিভিল ডিফেন্স",
    nameEn: "Fire Service & Civil Defence",
    noteBn: "বরিশাল ফায়ার স্টেশন",
    noteEn: "Barishal fire station",
    phone: "0431-62222",
    icon: "fire",
  },
] as const;

export const telHref = (phone: string) => `tel:${phone.replace(/[^0-9+]/g, "")}`;
