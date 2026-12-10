"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  ChevronDown,
  ExternalLink,
  Landmark,
  Layers,
  MapPin,
  PenLine,
  ShieldAlert,
} from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { CallButton, Callout, EmptyState, LoadingRows, PageBoard, SearchField, TabStrip, useUrlTab } from "@/components/sign";
import JobHighlightCta from "./JobHighlightCta";
import { JOB_KIND_LABELS, daysLeft, useGetJobsQuery, type Job, type JobKind } from "@/redux/features/jobs/jobsApi";

const TABS = ["all", "government", "private"] as const;
type Tab = (typeof TABS)[number];
const TAB_KIND: Record<Tab, JobKind | undefined> = { all: undefined, government: "GOVERNMENT", private: "LOCAL" };

export function formatDay(iso: string, bn: boolean) {
  return new Date(iso).toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" });
}

/** "Closes today" / "2 days left", in red only when the deadline is close. */
export function DeadlineTag({ deadline, className }: { deadline: string | null; className?: string }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const left = daysLeft(deadline);
  if (left === null || left > 3 || left < 0) return null;
  const text = left === 0 ? (bn ? "আজ শেষ দিন" : "Closes today") : bn ? `আর ${toBnDigits(left)} দিন` : `${left} day${left > 1 ? "s" : ""} left`;
  return <span className={cn("rounded-sm bg-lal px-1.5 py-px text-xs font-semibold text-white", className)}>{text}</span>;
}

export default function JobsHub({ initialTab }: { initialTab: string }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const [tab, setTab] = useUrlTab<Tab>(initialTab as Tab, TABS);
  const [query, setQuery] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const id = setTimeout(() => setQ(query.trim()), 300);
    return () => clearTimeout(id);
  }, [query]);

  const { data, isLoading, isFetching, isError } = useGetJobsQuery({ kind: TAB_KIND[tab], q: q || undefined });
  const jobs = data?.jobs ?? [];
  const counts = data?.counts;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageBoard
        icon={Briefcase}
        title={bn ? "বরিশালের চাকরি" : "Jobs in Barishal"}
        subtitle={
          bn
            ? "সরকারি নিয়োগ বিজ্ঞপ্তি আর বরিশালের প্রতিষ্ঠানের চাকরি এক জায়গায়। প্রতিটি পোস্ট প্রকাশের আগে যাচাই করা হয়, আর শেষ তারিখের পর নিজে থেকেই সরে যায়।"
            : "Government circulars and jobs at Barishal employers in one place. Every post is checked before it goes up, and drops off after its deadline."
        }
        actions={
          <Link href="/jobs/post" className="btn-quiet">
            <PenLine className="h-4 w-4" aria-hidden />
            {bn ? "চাকরির বিজ্ঞাপন দিন" : "Post a job"}
          </Link>
        }
      />

      <Callout tone="warn" icon={ShieldAlert} title={bn ? "চাকরি পেতে কাউকে টাকা দেবেন না" : "Never pay to get a job"}>
        {bn
          ? "জামানত, রেজিস্ট্রেশন বা ‘প্রসেসিং ফি’ চাইলে সেটি প্রতারণা হতে পারে। সরকারি চাকরিতে শুধু বিজ্ঞপ্তিতে লেখা আবেদন ফি নির্ধারিত পদ্ধতিতে দিতে হয়।"
          : "A request for a deposit, registration or ‘processing fee’ is a common scam. Government jobs only charge the application fee printed in the official circular, paid the way it describes."}
      </Callout>

      <TabStrip
        label={bn ? "চাকরির ধরন" : "Job type"}
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "all", label: bn ? "সব চাকরি" : "All jobs", icon: Layers, count: counts ? counts.GOVERNMENT + counts.LOCAL : undefined },
          { id: "government", label: JOB_KIND_LABELS.GOVERNMENT[bn ? "bn" : "en"], icon: Landmark, count: counts?.GOVERNMENT },
          { id: "private", label: JOB_KIND_LABELS.LOCAL[bn ? "bn" : "en"], icon: Building2, count: counts?.LOCAL },
        ]}
      />

      <SearchField
        value={query}
        onChange={setQuery}
        placeholder={bn ? "পদ, প্রতিষ্ঠান বা এলাকা খুঁজুন" : "Search by role, employer or area"}
        className="max-w-xl"
      />

      <section aria-label={bn ? "চাকরির তালিকা" : "Job list"} aria-busy={isFetching}>
        {isLoading ? (
          <LoadingRows rows={5} />
        ) : isError ? (
          <EmptyState message={bn ? "তালিকা আনা যায়নি। একটু পরে আবার চেষ্টা করুন।" : "Couldn't load the list. Please try again shortly."} />
        ) : jobs.length === 0 ? (
          <EmptyState
            message={
              q
                ? bn
                  ? `“${q}” মেলে এমন কোনো চাকরি নেই`
                  : `No jobs match “${q}”`
                : bn
                  ? "এই মুহূর্তে এখানে কোনো চাকরি নেই। নতুন বিজ্ঞপ্তি এলে এখানে দেখাবে।"
                  : "No jobs here right now. New circulars will appear here."
            }
            action={
              <Link href="/jobs/post" className="btn-quiet">
                {bn ? "আপনার প্রতিষ্ঠানের চাকরি দিন" : "Post your vacancy"}
              </Link>
            }
          />
        ) : (
          <>
            <p className="mb-2 text-sm text-ink-mute">
              {bn ? `${toBnDigits(jobs.length)}টি চাকরি` : `${jobs.length} job${jobs.length > 1 ? "s" : ""}`}
            </p>
            <ul className="ruled rounded-md border border-line">
              {jobs.map((job) => (
                <JobRow key={job.id} job={job} />
              ))}
            </ul>
          </>
        )}
      </section>

      <JobHighlightCta />
    </div>
  );
}

function JobRow({ job }: { job: Job }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const [open, setOpen] = useState(false);
  const employer = job.employer || job.sourceName || "";
  const panelId = `job-${job.id}`;

  return (
    <li className={cn(job.highlighted && "bg-brand-50")}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-start gap-4 px-4 py-4 text-left transition-colors hover:bg-paper-wash sm:px-5"
      >
        <div className="min-w-0 flex-1">
          <p className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            <span className="font-semibold text-brand">{JOB_KIND_LABELS[job.kind][bn ? "bn" : "en"]}</span>
            {job.highlighted && (
              <span className="rounded-sm border border-line-strong px-1.5 text-ink-mute">{bn ? "বিজ্ঞাপিত" : "Featured"}</span>
            )}
            <DeadlineTag deadline={job.deadline} />
          </p>
          <h3 className="lettering-semi text-lg leading-snug text-ink">{job.title}</h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-ink-mute">
            {employer && <span className="font-medium text-ink-soft">{employer}</span>}
            {job.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden />
                {job.location}
              </span>
            )}
          </p>
        </div>
        <div className="shrink-0 text-right">
          {job.deadline ? (
            <>
              <p className="text-xs text-ink-mute">{bn ? "শেষ তারিখ" : "Apply by"}</p>
              <p className="lettering tabular text-lg leading-tight text-ink">{formatDay(job.deadline, bn)}</p>
            </>
          ) : (
            <p className="text-xs text-ink-mute">{bn ? "বিজ্ঞপ্তিতে তারিখ দেখুন" : "Date in circular"}</p>
          )}
          <ChevronDown className={cn("ml-auto mt-1 h-5 w-5 text-ink-faint transition-transform", open && "rotate-180")} aria-hidden />
        </div>
      </button>

      {open && (
        <div id={panelId} className="space-y-4 border-t border-line px-4 pb-5 pt-4 sm:px-5">
          {(job.salary || job.vacancies) && (
            <dl className="flex flex-wrap gap-x-8 gap-y-2">
              {job.vacancies && (
                <div>
                  <dt className="text-xs text-ink-mute">{bn ? "পদ সংখ্যা" : "Vacancies"}</dt>
                  <dd className="font-semibold text-ink">{bn ? `${toBnDigits(job.vacancies)}টি` : job.vacancies}</dd>
                </div>
              )}
              {job.salary && (
                <div>
                  <dt className="text-xs text-ink-mute">{bn ? "বেতন" : "Salary"}</dt>
                  <dd className="font-semibold text-ink">{job.salary}</dd>
                </div>
              )}
            </dl>
          )}
          {job.description && <p className="max-w-[68ch] whitespace-pre-line text-ink-soft">{job.description}</p>}
          {job.howToApply && (
            <div>
              <p className="text-xs font-semibold text-ink-mute">{bn ? "কীভাবে আবেদন করবেন" : "How to apply"}</p>
              <p className="max-w-[68ch] whitespace-pre-line text-ink">{job.howToApply}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {job.contactPhone && <CallButton phone={job.contactPhone} showNumber />}
            {job.applyUrl && (
              <a href={job.applyUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <ExternalLink className="h-4 w-4" aria-hidden />
                {job.kind === "GOVERNMENT" && job.sourceUrl === job.applyUrl
                  ? bn
                    ? "পুরো বিজ্ঞপ্তি পড়ুন"
                    : "Read the full circular"
                  : bn
                    ? "আবেদনের লিংক"
                    : "Apply online"}
              </a>
            )}
          </div>
          {job.sourceName && (
            <p className="text-xs text-ink-mute">
              {bn ? "সূত্র: " : "Source: "}
              {job.sourceName}
              {job.kind === "GOVERNMENT" &&
                (bn ? " · আবেদনের আগে মূল সরকারি বিজ্ঞপ্তি মিলিয়ে নিন।" : " · Check the official circular before applying.")}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
