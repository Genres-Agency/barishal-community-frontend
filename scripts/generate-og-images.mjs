/**
 * Makes the share-preview cards (public/og/*.png, 1200×630) and the PNG app icons.
 *
 *   pnpm og:generate
 *
 * Why not next/og's ImageResponse? It cannot shape Bengali script (conjuncts and
 * vowel signs break), so the cards are rendered in real Chromium with Anek Bangla
 * and committed as static files. Re-run this after changing any text below, then
 * commit the PNGs. Needs internet access for the Google Fonts stylesheet.
 */
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = (...p) => path.join(root, ...p);

const BRAND = "#0A5C45";
const BRAND_DEEP = "#063D2E";
const MARIGOLD = "#F5B700";

/** One card per share target. Keep headlines to two short lines. */
const CARDS = [
  {
    file: "default",
    eyebrow: "বরিশালের প্রতিদিনের তথ্যবোর্ড",
    headline: "লঞ্চ, বাস, ডাক্তার ও<br>জরুরি তথ্য — এক জায়গায়",
    chips: ["লঞ্চ ও বাস কাউন্টার", "ডাক্তারের চেম্বার", "রক্তদাতা", "নোটিশবোর্ড", "চাকরি"],
  },
  {
    file: "transit",
    eyebrow: "যাতায়াত",
    headline: "লঞ্চ ও বাস কাউন্টারের<br>নম্বর, অনলাইন টিকিট",
    chips: ["লঞ্চ কাউন্টার", "বাস কাউন্টার", "ইজি-বাইক ভাড়া", "কুয়াকাটা যাত্রা"],
  },
  {
    file: "healthcare",
    eyebrow: "স্বাস্থ্যসেবা",
    headline: "ডাক্তারের চেম্বার,<br>সিরিয়াল ও SBMCH",
    chips: ["ডাক্তার ও চেম্বার", "SBMCH হাসপাতাল", "পরীক্ষার খরচ", "রক্তদাতা"],
  },
  {
    file: "services",
    eyebrow: "স্থানীয় সেবা",
    headline: "মিস্ত্রি, দোকান<br>ও নোটিশবোর্ড",
    chips: ["মিস্ত্রি ও কারিগর", "দোকান ও মোকাম", "সরকারি নোটিশ"],
  },
  {
    file: "jobs",
    eyebrow: "চাকরি",
    headline: "বরিশালের সরকারি<br>ও স্থানীয় চাকরি",
    chips: ["সরকারি নিয়োগ বিজ্ঞপ্তি", "বেসরকারি চাকরি", "বিনামূল্যে পোস্ট করুন"],
  },
  {
    file: "barishal",
    eyebrow: "বরিশাল পরিচিতি",
    headline: "চন্দ্রদ্বীপ থেকে<br>আজকের বরিশাল",
    chips: ["ইতিহাস", "নদী", "মানুষ ও সংস্কৃতি"],
    photo: "public/places/kirtankhola.jpg",
  },
  {
    file: "about",
    eyebrow: "আমাদের সম্পর্কে",
    headline: "বরিশালের দরকারি তথ্য,<br>এক জায়গায়, বাংলায়",
    chips: ["উৎসসহ তথ্য", "সরাসরি কল", "সবার জন্য বিনামূল্যে"],
  },
  {
    file: "advertise",
    eyebrow: "বিজ্ঞাপন",
    headline: "আপনার চেম্বার, দোকান<br>বা সেবার বিজ্ঞাপন দিন",
    chips: ["বিকাশে পেমেন্ট", "মাসিক কল রিপোর্ট"],
  },
];

const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Anek+Bangla:wdth,wght@75..125,400..800&display=block";

/** The building mark from src/app/icon.svg, without its background. */
const MARK = (size, stroke = MARIGOLD, viewBox = "0 0 64 64") =>
  `<svg width="${size}" height="${size}" viewBox="${viewBox}"><path d="M18 44h28M22 44V24h20v20M26 24v-6h12v6" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const cardHtml = (c, photoDataUrl) => `<!doctype html>
<html lang="bn"><head><meta charset="utf-8">
<link rel="stylesheet" href="${FONT_CSS}">
<style>
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; }
  body { font-family: "Anek Bangla", sans-serif; background: ${BRAND}; color: #fff; overflow: hidden; }
  .card { position: relative; width: 1200px; height: 630px; display: flex; }
  /* Signboard inner rule, as on the site's .board */
  .card::after { content: ""; position: absolute; inset: 18px; border: 2px solid rgba(255,255,255,.5); border-radius: 10px; pointer-events: none; z-index: 3; }
  .main { position: relative; z-index: 2; flex: 1; padding: 62px 70px 60px; display: flex; flex-direction: column; }
  .brand { display: flex; align-items: center; gap: 16px; }
  .logo { width: 64px; height: 64px; border-radius: 10px; background: ${BRAND_DEEP}; display: grid; place-items: center; }
  .name { font-size: 34px; font-weight: 700; font-variation-settings: "wdth" 88; line-height: 1.1; }
  .name small { display: block; font-size: 20px; font-weight: 500; opacity: .75; letter-spacing: .02em; font-variation-settings: "wdth" 100; }
  .body { margin-top: auto; margin-bottom: auto; }
  .eyebrow { color: ${MARIGOLD}; font-size: 34px; font-weight: 700; font-variation-settings: "wdth" 88; margin-bottom: 10px; }
  h1 { font-size: ${c.photo ? 78 : 88}px; font-weight: 800; font-variation-settings: "wdth" 78; line-height: 1.12; letter-spacing: -0.01em; }
  .chips { display: flex; flex-wrap: wrap; gap: 12px; }
  .chip { font-size: 25px; font-weight: 600; padding: 8px 20px 6px; border-radius: 999px; background: rgba(255,255,255,.13); border: 1.5px solid rgba(255,255,255,.28); }
  .ghost { position: absolute; right: -70px; top: -60px; opacity: .09; z-index: 1; }
  .photo { position: relative; width: 430px; flex: none; background: center/cover no-repeat url(${photoDataUrl || "none"}); }
  .photo::before { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, ${BRAND} 0%, rgba(10,92,69,0) 35%); }
</style></head>
<body><div class="card">
  <div class="main">
    <div class="brand"><div class="logo">${MARK(62)}</div><div class="name">বরিশাল কমিউনিটি<small>Barishal Community</small></div></div>
    <div class="body"><p class="eyebrow">${c.eyebrow}</p><h1>${c.headline}</h1></div>
    <div class="chips">${c.chips.map((t) => `<span class="chip">${t}</span>`).join("")}</div>
  </div>
  ${c.photo ? `<div class="photo"></div>` : `<div class="ghost">${MARK(420, "#FFFFFF")}</div>`}
</div></body></html>`;

/** App icons: full-bleed so iOS / Android masks don't show transparent corners. `scale` is the mark's share of the icon. */
const iconHtml = (size, scale) => `<!doctype html><html><head><style>
  * { margin: 0; } html, body { width: ${size}px; height: ${size}px; background: ${BRAND}; }
  body { display: grid; place-items: center; }
</style></head><body>${MARK(Math.round(size * scale), MARIGOLD, "14 13 36 36")}</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const c of CARDS) {
    const photo = c.photo ? `data:image/jpeg;base64,${(await readFile(out(c.photo))).toString("base64")}` : null;
    await page.setContent(cardHtml(c, photo), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    if (!(await page.evaluate(() => document.fonts.check('800 40px "Anek Bangla"', "বরিশাল")))) {
      throw new Error("Anek Bangla did not load; check the network and try again.");
    }
    await page.screenshot({ path: out("public/og", `${c.file}.png`) });
    console.log(`public/og/${c.file}.png`);
  }

  const icons = [
    ["public/icons/icon-192.png", 192, 0.6],
    ["public/icons/icon-512.png", 512, 0.6],
    // Maskable: keep the mark well inside the central 80% safe zone.
    ["public/icons/icon-maskable-512.png", 512, 0.45],
    // Next serves src/app/apple-icon.png as <link rel="apple-touch-icon">.
    ["src/app/apple-icon.png", 180, 0.6],
  ];
  for (const [file, size, scale] of icons) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(iconHtml(size, scale));
    await page.screenshot({ path: out(file) });
    console.log(file);
  }
} finally {
  await browser.close();
}
