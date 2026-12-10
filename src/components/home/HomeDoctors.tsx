"use client";

import Link from "next/link";
import { ArrowRight, Droplet, Hospital, Stethoscope } from "lucide-react";
import { specialtyIcon, splitSpecialtyName } from "@/lib/specialty-icons";
import { useLocale } from "@/lib/i18n";
import type { DoctorSpecialtyItem } from "@/redux/features/healthcare/healthcareApi";

/**
 * "Which doctor do you need?": specialties as big wayfinding tiles, like the signs on a
 * hospital corridor. Each tile names the department and how many doctors we list.
 */
export default function HomeDoctors({ specialties }: { specialties: DoctorSpecialtyItem[] }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";

  return (
    <section aria-labelledby="spec-title" className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="spec-title" className="lettering flex items-center gap-2.5 text-[2rem] leading-none text-ink sm:text-[2.5rem]">
          <Stethoscope className="h-7 w-7 shrink-0 text-brand sm:h-8 sm:w-8" strokeWidth={2.2} aria-hidden />
          {bn ? "কোন ডাক্তার দরকার?" : "Which doctor do you need?"}
        </h2>
        <Link href="/healthcare" className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">
          {bn ? "সব ডাক্তার" : "All doctors"}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <p className="mt-2 max-w-[56ch] text-ink-soft">
        {bn
          ? "বিভাগ বেছে নিন: চেম্বারের ঠিকানা, রোগী দেখার সময়, ফি আর সিরিয়ালের নম্বর।"
          : "Pick a department: chamber addresses, visiting hours, fees and serial numbers."}
      </p>

      <ul className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-3">
        {specialties.map((sp) => {
          const Icon = specialtyIcon(sp.icon);
          const name = bn ? sp.nameBn : sp.name;
          const [main, plain] = splitSpecialtyName(name);
          return (
            <li key={sp.id} className="bg-paper">
              <Link
                href={`/healthcare?tab=doctors&specialty=${sp.id}`}
                className="group flex h-full min-h-[132px] flex-col p-4 transition-colors hover:bg-brand hover:text-white sm:p-5"
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="grid h-11 w-11 place-items-center rounded-md bg-brand-50 text-brand transition-colors group-hover:bg-white/15 group-hover:text-white">
                    <Icon className="h-6 w-6" strokeWidth={2} aria-hidden />
                  </span>
                  <ArrowRight className="h-4 w-4 text-ink-faint transition-colors group-hover:text-white" aria-hidden />
                </span>
                <span className="lettering-semi mt-3 block text-lg leading-snug">{main}</span>
                {plain && <span className="text-sm text-ink-mute group-hover:text-white/80">{plain}</span>}
                <span className="mt-auto pt-2 text-sm font-semibold text-brand group-hover:text-white">
                  {sp.doctorCount > 0
                    ? bn
                      ? `${toBnDigits(sp.doctorCount)} জন ডাক্তার`
                      : `${sp.doctorCount} doctor${sp.doctorCount > 1 ? "s" : ""}`
                    : bn
                      ? "শিগগিরই যোগ হচ্ছে"
                      : "Coming soon"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* The two health jobs that can't wait for a chamber */}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Link href="/healthcare?tab=blood" className="group flex items-center gap-3 rounded-md border border-line px-4 py-3 transition-colors hover:border-lal hover:bg-lal-50">
          <Droplet className="h-5 w-5 shrink-0 text-lal" aria-hidden />
          <span className="flex-1">
            <span className="block font-semibold text-ink">{bn ? "রক্ত দরকার?" : "Need blood?"}</span>
            <span className="text-sm text-ink-mute">{bn ? "গ্রুপ অনুযায়ী রক্তদাতার নম্বর" : "Donors by blood group"}</span>
          </span>
          <ArrowRight className="h-4 w-4 text-ink-faint" aria-hidden />
        </Link>
        <Link href="/healthcare?tab=sbmch" className="group flex items-center gap-3 rounded-md border border-line px-4 py-3 transition-colors hover:border-brand hover:bg-brand-50">
          <Hospital className="h-5 w-5 shrink-0 text-brand" aria-hidden />
          <span className="flex-1">
            <span className="block font-semibold text-ink">{bn ? "শের-ই-বাংলা মেডিকেল" : "SBMCH hospital"}</span>
            <span className="text-sm text-ink-mute">{bn ? "জরুরি বিভাগ, আউটডোর ও ওয়ার্ড" : "Emergency, outdoor and wards"}</span>
          </span>
          <ArrowRight className="h-4 w-4 text-ink-faint" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
