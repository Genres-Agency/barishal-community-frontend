"use client";

import Link from "next/link";
import { ArrowRight, Bike, MoveRight } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import type { FareGuideItem } from "@/redux/features/transit/transitApi";

/** "Barishal River Port (Launch Ghat)" → "Barishal River Port": the board needs short names. */
const short = (name: string) => name.replace(/\s*\(.*?\)\s*/g, " ").trim();

/**
 * The fare chart painted at an easy-bike stand: a green board, one ruled line per route,
 * fares in marigold numerals (the signboard's rule for numbers on green). Meant to be shown
 * to the driver when agreeing a price.
 */
export default function HomeFares({ fares }: { fares: FareGuideItem[] }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const n = (v: number) => (bn ? toBnDigits(v) : String(v));
  const rows = [...fares].sort((a, b) => a.indicativeFareMin - b.indicativeFareMin).slice(0, 5);

  return (
    <section aria-labelledby="fare-title" className="board flex min-w-0 flex-col px-5 py-6 sm:px-7 sm:py-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="fare-title" className="lettering flex items-center gap-2.5 text-[1.75rem] leading-none sm:text-[2.25rem]">
            <Bike className="h-7 w-7 shrink-0 text-white/85" strokeWidth={2.2} aria-hidden />
            {bn ? "ইজি-বাইক ভাড়া" : "Easy-bike fares"}
          </h2>
          <p className="mt-2 text-sm text-white/85">
            {bn ? "দিনের বেলার আনুমানিক ভাড়া, জনপ্রতি। দরদামের আগে দেখে নিন।" : "Typical daytime fare per person. Check before you agree a price."}
          </p>
        </div>
      </div>

      <table className="mt-5 w-full border-t border-white/25 text-left">
        <caption className="sr-only">{bn ? "রুট অনুযায়ী ইজি-বাইক ভাড়া" : "Easy-bike fares by route"}</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">{bn ? "রুট" : "Route"}</th>
            <th scope="col">{bn ? "ভাড়া" : "Fare"}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/20">
          {rows.map((f) => (
            <tr key={f.id}>
              <td className="py-3 pr-3 align-middle">
                <span className="block font-semibold leading-snug">
                  {short(bn ? f.originBn : f.origin)}
                  <MoveRight className="mx-1.5 inline h-4 w-4 text-white/60" aria-label={bn ? "থেকে" : "to"} />
                  {short(bn ? f.destinationBn : f.destination)}
                </span>
                {f.distanceKm ? (
                  <span className="tabular text-xs text-white/70">{bn ? `${n(f.distanceKm)} কিমি` : `${f.distanceKm} km`}</span>
                ) : null}
              </td>
              <td className="whitespace-nowrap py-3 text-right align-middle">
                <span className="lettering tabular text-[1.75rem] leading-none text-marigold">
                  ৳{n(f.indicativeFareMin)}
                  <span className="text-xl">–{n(f.indicativeFareMax)}</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/25 pt-4">
        <p className="text-xs text-white/75">{bn ? "ভাড়া আনুমানিক; ওঠার আগে চালকের সঙ্গে ঠিক করে নিন।" : "Fares are a guide; agree the price before you ride."}</p>
        <Link href="/transit?tab=easybike" className="inline-flex items-center gap-1 text-sm font-semibold text-white hover:underline">
          {bn ? "সব ভাড়া" : "All fares"}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
