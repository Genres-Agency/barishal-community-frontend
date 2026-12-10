import { toBengaliDigits } from "@/lib/i18n/LocaleContext";

export type Locale = "bn" | "en";

/** Parse every clock time inside a free-text departure string ("20:30", "06:30 AM & 03:30 PM"). Returns minutes after midnight. */
export function parseClockTimes(raw: string | undefined | null): number[] {
  if (!raw) return [];
  const out: number[] = [];
  const re = /(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const ap = m[3]?.toUpperCase();
    if (ap === "PM" && h < 12) h += 12;
    if (ap === "AM" && h === 12) h = 0;
    if (h > 23 || min > 59) continue;
    out.push(h * 60 + min);
  }
  return out;
}

export function isFrequentService(raw: string | undefined | null): boolean {
  return !!raw && /every|প্রতি/i.test(raw);
}

/** Minutes until the next of the given times, from `nowMin`. Wraps to tomorrow. */
export function minutesUntilNext(times: number[], nowMin: number): number | null {
  if (!times.length) return null;
  let best = Infinity;
  for (const t of times) {
    const d = t >= nowMin ? t - nowMin : t + 1440 - nowMin;
    if (d < best) best = d;
  }
  return best;
}

export function nextTime(times: number[], nowMin: number): number | null {
  if (!times.length) return null;
  const sorted = [...times].sort((a, b) => a - b);
  return sorted.find((t) => t >= nowMin) ?? sorted[0];
}

/** Bangla day-part names used on counters: ভোর, সকাল, দুপুর, বিকাল, সন্ধ্যা, রাত */
function dayPartBn(min: number): string {
  const h = Math.floor(min / 60);
  if (h >= 4 && h < 6) return "ভোর";
  if (h >= 6 && h < 12) return "সকাল";
  if (h >= 12 && h < 15) return "দুপুর";
  if (h >= 15 && h < 18) return "বিকাল";
  if (h >= 18 && h < 20) return "সন্ধ্যা";
  return "রাত";
}

/** "20:30" → "রাত ৮:৩০" (bn) or "8:30 PM" (en). */
export function formatClock(min: number, locale: Locale): string {
  const h24 = Math.floor(min / 60) % 24;
  const mm = String(min % 60).padStart(2, "0");
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  if (locale === "bn") return `${dayPartBn(min)} ${toBengaliDigits(`${h12}:${mm}`)}`;
  return `${h12}:${mm} ${h24 < 12 ? "AM" : "PM"}`;
}

/** Localize a raw departure string, replacing every clock time it contains. */
export function localizeDepartureText(raw: string | undefined | null, locale: Locale): string {
  if (!raw) return "";
  const re = /(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)?/g;
  const replaced = raw.replace(re, (match) => {
    const [t] = parseClockTimes(match);
    return t === undefined ? match : formatClock(t, locale);
  });
  if (locale === "bn") {
    return toBengaliDigits(
      replaced
        .replace(/Every\s+(\d+)\s*mins?/i, "প্রতি $1 মিনিটে")
        .replace(/\s*&\s*/g, " ও ")
    );
  }
  return replaced;
}

export function formatWait(mins: number, locale: Locale): string {
  if (mins < 60) return locale === "bn" ? `${toBengaliDigits(mins)} মিনিট পর` : `in ${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (locale === "bn") return `${toBengaliDigits(h)} ঘণ্টা${m ? ` ${toBengaliDigits(m)} মিনিট` : ""} পর`;
  return `in ${h}h${m ? ` ${m}m` : ""}`;
}

/* ---------- Bangla calendar (Bangladesh revised, 2019) ---------- */

const BN_MONTHS = [
  "বৈশাখ",
  "জ্যৈষ্ঠ",
  "আষাঢ়",
  "শ্রাবণ",
  "ভাদ্র",
  "আশ্বিন",
  "কার্তিক",
  "অগ্রহায়ণ",
  "পৌষ",
  "মাঘ",
  "ফাল্গুন",
  "চৈত্র",
];

const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** Returns e.g. "২৪ অগ্রহায়ণ ১৪৩৩". Pohela Boishakh = 14 April. */
export function banglaDate(d: Date): string {
  const y = d.getFullYear();
  const start = new Date(y, 3, 14);
  const startYear = d >= start ? y : y - 1;
  const boishakh1 = new Date(startYear, 3, 14);
  let day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(boishakh1.getFullYear(), 3, 14)) / 86400000);
  // Falgun falls in the Gregorian year after Boishakh started
  const falgunLen = isLeap(startYear + 1) ? 30 : 29;
  const lens = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, falgunLen, 30];
  let month = 0;
  while (month < 11 && day >= lens[month]) {
    day -= lens[month];
    month++;
  }
  return `${toBengaliDigits(day + 1)} ${BN_MONTHS[month]} ${toBengaliDigits(startYear - 593)}`;
}

export function gregorianDate(d: Date, locale: Locale): string {
  return d.toLocaleDateString(locale === "bn" ? "bn-BD" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Split a clock into its numerals and its day-part/AM-PM, for two-line display. */
export function splitClock(min: number, locale: Locale): { main: string; sub: string } {
  const h24 = Math.floor(min / 60) % 24;
  const mm = String(min % 60).padStart(2, "0");
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  if (locale === "bn") return { main: toBengaliDigits(`${h12}:${mm}`), sub: dayPartBn(min) };
  return { main: `${h12}:${mm}`, sub: h24 < 12 ? "AM" : "PM" };
}

/** "Every 45 mins (06:00 - 22:00)" → "প্রতি ৪৫ মিনিটে" / "Every 45 mins" */
export function frequencyLabel(raw: string | undefined | null, locale: Locale): string {
  const m = raw?.match(/(\d+)\s*min/i);
  if (!m) return locale === "bn" ? "সারাদিন" : "All day";
  return locale === "bn" ? `প্রতি ${toBengaliDigits(m[1])} মিনিটে` : `Every ${m[1]} min`;
}
