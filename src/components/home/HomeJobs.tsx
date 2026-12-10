"use client";

import Link from "next/link";
import { ArrowRight, Briefcase, Building2, Landmark, PenLine } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LoadingRows } from "@/components/sign";
import { JOB_KIND_LABELS, useGetJobsQuery } from "@/redux/features/jobs/jobsApi";
import Image from "next/image";
import { PLACES, heroFocus } from "@/lib/places";
import { DeadlineTag, formatDay } from "@/components/jobs/JobsHub";

/**
 * Full-width jobs section on the home board, right after the daily grid, so the job board is
 * the next thing a visitor meets when they scroll. Left: job seekers (counts + newest posts).
 * Right: a photo board for employers (posting is free). Shown even when the
 * list is empty, because the employer side is what fills it.
 */
const employerPhoto = PLACES.find((p) => p.id === "bibir-pukur") ?? PLACES[0];

export default function HomeJobs() {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const { data, isLoading } = useGetJobsQuery({ limit: 4 });
  const jobs = data?.jobs ?? [];
  const counts = data?.counts;
  const num = (n: number) => (bn ? toBnDigits(n) : String(n));

  const doors = [
    { href: "/jobs?tab=government", icon: Landmark, label: JOB_KIND_LABELS.GOVERNMENT[bn ? "bn" : "en"], count: counts?.GOVERNMENT },
    { href: "/jobs?tab=private", icon: Building2, label: JOB_KIND_LABELS.LOCAL[bn ? "bn" : "en"], count: counts?.LOCAL },
  ];

  return (
    <section aria-labelledby="jobs-title" className="grid overflow-hidden rounded-md border border-line lg:grid-cols-[minmax(0,1fr)_380px]">
      {/* ---------- For job seekers ---------- */}
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div>
            <h2 id="jobs-title" className="lettering flex items-center gap-2.5 text-[2rem] leading-none text-ink sm:text-[2.75rem]">
              <Briefcase className="h-7 w-7 shrink-0 text-brand sm:h-9 sm:w-9" strokeWidth={2.2} aria-hidden />
              {bn ? "বরিশালের চাকরি" : "Jobs in Barishal"}
            </h2>
            <p className="mt-2 max-w-[52ch] text-ink-soft">
              {bn
                ? "সরকারি নিয়োগ বিজ্ঞপ্তি আর বরিশালের প্রতিষ্ঠানের চাকরি, যাচাই করা, শেষ তারিখসহ।"
                : "Government circulars and jobs at Barishal employers, checked, with their deadlines."}
            </p>
          </div>

          {/* Count doors: big numerals, one tap into each list */}
          <nav aria-label={bn ? "চাকরির ধরন" : "Job types"}>
            <ul className="flex divide-x divide-line overflow-hidden rounded-md border border-line">
              {doors.map(({ href, icon: Icon, label, count }) => (
                <li key={href}>
                  <Link href={href} className="group flex min-w-[124px] items-center gap-3 px-4 py-3 transition-colors hover:bg-brand hover:text-white">
                    <Icon className="h-5 w-5 shrink-0 text-brand group-hover:text-white" aria-hidden />
                    <span>
                      <span className="lettering tabular block text-[1.75rem] leading-none">{count === undefined ? "—" : num(count)}</span>
                      <span className="text-sm font-semibold text-ink-soft group-hover:text-white/85">{label}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-5">
          {isLoading ? (
            <LoadingRows rows={3} />
          ) : jobs.length === 0 ? (
            <p className="rounded-md border border-dashed border-line-strong px-4 py-6 text-center text-ink-mute">
              {bn
                ? "নতুন নিয়োগ বিজ্ঞপ্তি যাচাই করে প্রতিদিন যোগ করা হয়। শিগগিরই এখানে দেখবেন।"
                : "New circulars are checked and added every day. They'll appear here soon."}
            </p>
          ) : (
            <ul className="ruled rounded-md border border-line">
              {jobs.map((j) => (
                <li key={j.id} className={cn(j.highlighted && "bg-brand-50")}>
                  <Link href="/jobs" className="group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-paper-wash">
                    <span className="min-w-0 flex-1">
                      <span className="mb-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span className="font-semibold text-brand">{JOB_KIND_LABELS[j.kind][bn ? "bn" : "en"]}</span>
                        {j.highlighted && (
                          <span className="rounded-sm border border-line-strong px-1.5 text-ink-mute">{bn ? "বিজ্ঞাপিত" : "Featured"}</span>
                        )}
                        <DeadlineTag deadline={j.deadline} />
                      </span>
                      <span className="line-clamp-2 font-semibold text-ink group-hover:text-brand">{j.title}</span>
                      {(j.employer || j.sourceName) && (
                        <span className="block truncate text-sm text-ink-mute">{j.employer || j.sourceName}</span>
                      )}
                    </span>
                    {j.deadline && (
                      <span className="shrink-0 text-right">
                        <span className="block text-xs text-ink-mute">{bn ? "শেষ তারিখ" : "Apply by"}</span>
                        <span className="lettering tabular block text-lg leading-tight text-ink">{formatDay(j.deadline, bn)}</span>
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link href="/jobs" className="btn-primary mt-5">
          {bn ? "সব চাকরি দেখুন" : "See all jobs"}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      {/* ---------- For employers: free posting, over a photo of the Bibir Pukur shopfronts ---------- */}
      <div className="board isolate m-3 flex min-h-[340px] flex-col overflow-hidden px-5 py-6 sm:px-7 sm:py-8 lg:ml-0">
        <Image
          src={employerPhoto.image.src}
          alt=""
          fill
          quality={60}
          sizes="(min-width: 1024px) 380px, 100vw"
          className="-z-20 object-cover"
          style={{ objectPosition: heroFocus(employerPhoto.id) }}
        />
        <div className="absolute inset-0 -z-10 bg-brand-900/[0.74]" aria-hidden />

        <PenLine className="mb-3 h-7 w-7 text-white/85" strokeWidth={2.2} aria-hidden />
        <p className="lettering text-3xl leading-tight sm:text-4xl">{bn ? "কর্মী খুঁজছেন?" : "Hiring?"}</p>
        <p className="mt-2 text-white/90">
          {bn
            ? "বরিশালের দোকান, প্রতিষ্ঠান বা অফিসের চাকরির বিজ্ঞাপন দিন, যেখানে বরিশালের মানুষ চাকরি খোঁজে।"
            : "Advertise a job at your Barishal shop, business or office, where people in Barishal look for work."}
        </p>

        <div className="mt-5 border-t border-white/25 pt-4">
          <p className="flex items-baseline gap-3">
            <span className="lettering tabular text-5xl leading-none text-marigold">{bn ? "৳০" : "৳0"}</span>
            <span className="lettering-semi text-xl leading-tight">{bn ? "পোস্ট করা সম্পূর্ণ বিনামূল্যে" : "Posting is completely free"}</span>
          </p>
          <p className="mt-2 text-sm text-white/85">
            {bn ? "যাচাইয়ের পর প্রকাশ হয়, শেষ তারিখ পর্যন্ত থাকে।" : "Goes up once checked, stays until the deadline."}
          </p>
        </div>

        <div className="mt-auto pt-6">
          <Link href="/jobs/post" className="btn border border-white/60 bg-white text-brand hover:bg-brand-50">
            {bn ? "বিনামূল্যে শুরু করুন" : "Start for free"}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          {/* Credit is required by the photo's CC BY-SA licence. */}
          <p className="mt-4 text-[0.7rem] text-white/70">
            {bn ? `ছবি: ${employerPhoto.nameBn} · ` : `Photo: ${employerPhoto.nameEn} · `}
            <a href={employerPhoto.image.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {employerPhoto.image.author}, {employerPhoto.image.license}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
