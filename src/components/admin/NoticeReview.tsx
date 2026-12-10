"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  ClipboardCheck,
  ExternalLink,
  Inbox,
  Newspaper,
  LogIn,
  Briefcase,
  Stethoscope,
  Ship,
  Wrench,
  Megaphone,
  Pencil,
  Pin,
  RefreshCw,
  Rss,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/features/auth/authSlice";
import {
  type NoticeFeedSource,
  type NoticeSeverity,
  type PendingNotice,
  useApproveNoticeMutation,
  useGetFeedSourcesQuery,
  useGetPendingNoticesQuery,
  useRejectNoticeMutation,
  useRunAllFeedsMutation,
  useUpdateFeedSourceMutation,
} from "@/redux/features/notice-ingest/noticeIngestApi";
import NewsPanel from "./NewsPanel";
import JobsPanel from "./JobsPanel";
import HealthcarePanel from "./HealthcarePanel";
import TransitPanel from "./TransitPanel";
import ServicesPanel from "./ServicesPanel";
import { useGetJobsPendingCountQuery } from "@/redux/features/jobs/jobsApi";
import SponsoredPanel from "./SponsoredPanel";
import AdminsPanel from "./AdminsPanel";
import { Callout, EmptyState, LoadingRows, PageBoard, TabStrip, useUrlTab } from "@/components/sign";
import { cn } from "@/lib/utils";

const TABS = ["news", "pending", "sources", "jobs", "health", "transit", "services", "ads", "admins"] as const;
type Tab = (typeof TABS)[number];

function useRelativeTime() {
  const { locale } = useLocale();
  const rtf = new Intl.RelativeTimeFormat(locale === "bn" ? "bn-BD" : "en", { numeric: "auto" });
  return (iso?: string | null) => {
    if (!iso) return "—";
    const mins = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
    if (Math.abs(mins) < 60) return rtf.format(mins, "minute");
    const hours = Math.round(mins / 60);
    if (Math.abs(hours) < 48) return rtf.format(hours, "hour");
    return rtf.format(Math.round(hours / 24), "day");
  };
}

export default function NoticeReview({ initialTab = "news" }: { initialTab?: string }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const user = useAppSelector(selectCurrentUser);
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const [tab, setTab] = useUrlTab<Tab>(initialTab as Tab, TABS);

  const pending = useGetPendingNoticesQuery(undefined, { skip: !isAdmin, pollingInterval: 5 * 60_000 });
  const sources = useGetFeedSourcesQuery(undefined, { skip: !isAdmin });
  const jobsPending = useGetJobsPendingCountQuery(undefined, { skip: !isAdmin, pollingInterval: 10 * 60_000 });
  const [runAll, { isLoading: running }] = useRunAllFeedsMutation();

  const onRun = async () => {
    try {
      const res = await runAll().unwrap();
      if (!Array.isArray(res)) {
        toast.info(bn ? "আগের আনা এখনো চলছে" : "A fetch is already running");
        return;
      }
      const published = res.reduce((n, r) => n + r.published, 0);
      const queued = res.reduce((n, r) => n + r.queued, 0);
      const failed = res.filter((r) => r.error).length;
      toast.success(
        bn
          ? `${toBnDigits(published)}টি প্রকাশিত, ${toBnDigits(queued)}টি রিভিউতে${failed ? `, ${toBnDigits(failed)}টি উৎসে সমস্যা` : ""}`
          : `${published} published, ${queued} to review${failed ? `, ${failed} source(s) failed` : ""}`,
      );
    } catch {
      toast.error(bn ? "আনা যায়নি, পরে চেষ্টা করুন" : "Fetch failed, try again later");
    }
  };

  if (!user) {
    return (
      <Gate
        icon={LogIn}
        title={bn ? "সাইন ইন করুন" : "Sign in first"}
        body={bn ? "নোটিশ রিভিউ শুধু অ্যাডমিনদের জন্য।" : "Notice review is for admins only."}
        action={
          <Link href="/auth" className="btn-primary">
            {bn ? "সাইন ইন" : "Sign in"}
          </Link>
        }
      />
    );
  }
  if (!isAdmin) {
    return (
      <Gate
        icon={ShieldAlert}
        title={bn ? "অনুমতি নেই" : "Not allowed"}
        body={bn ? "এই পাতা দেখতে অ্যাডমিন অ্যাকাউন্ট লাগবে।" : "You need an admin account to see this page."}
        action={
          <Link href="/" className="btn-quiet">
            {bn ? "হোমে ফিরুন" : "Back to home"}
          </Link>
        }
      />
    );
  }

  const pendingCount = pending.data?.length ?? 0;

  return (
    <div className="container space-y-6 pb-16 pt-5 sm:pt-8">
      <PageBoard
        icon={ClipboardCheck}
        title={bn ? "ড্যাশবোর্ড" : "Dashboard"}
        subtitle={
          bn
            ? "হোমের খবর ও নোটিশবোর্ড। সংবাদপত্র থেকে প্রতি ঘণ্টায় নিজে থেকেই খবর আসে; এখানে শুধু যা দরকার তা ঠিক করে দিন।"
            : "Home-page news and the noticeboard. Stories arrive from local papers every hour; adjust only what you need to."
        }
        actions={
          <button type="button" onClick={onRun} disabled={running} className="btn border border-white/60 bg-white text-brand hover:bg-brand-50">
            <RefreshCw className={cn("h-4 w-4", running && "animate-spin")} aria-hidden />
            {running ? (bn ? "আনা হচ্ছে…" : "Fetching…") : bn ? "এখনই নতুন খবর আনুন" : "Fetch now"}
          </button>
        }
      />

      <TabStrip<Tab>
        label={bn ? "রিভিউ বিভাগ" : "Review sections"}
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "news", label: bn ? "হোমের খবর" : "Home news", icon: Newspaper },
          { id: "pending", label: bn ? "নোটিশ রিভিউ" : "Notices to review", icon: Inbox, count: pendingCount },
          { id: "sources", label: bn ? "খবরের উৎস" : "Sources", icon: Rss, count: sources.data?.length },
          { id: "jobs", label: bn ? "চাকরি" : "Jobs", icon: Briefcase, count: jobsPending.data?.pending || undefined },
          { id: "health", label: bn ? "ডাক্তার ও স্বাস্থ্য" : "Doctors & health", icon: Stethoscope },
          { id: "transit", label: bn ? "যাতায়াত" : "Transport", icon: Ship },
          { id: "services", label: bn ? "সেবা ও দোকান" : "Services & shops", icon: Wrench },
          { id: "ads", label: bn ? "বিজ্ঞাপন" : "Sponsored", icon: Megaphone },
          { id: "admins", label: bn ? "অ্যাডমিন" : "Admins", icon: Users },
        ]}
      />

      {tab === "jobs" ? (
        <JobsPanel />
      ) : tab === "health" ? (
        <HealthcarePanel />
      ) : tab === "transit" ? (
        <TransitPanel />
      ) : tab === "services" ? (
        <ServicesPanel />
      ) : tab === "admins" ? (
        <AdminsPanel />
      ) : tab === "ads" ? (
        <SponsoredPanel />
      ) : tab === "news" ? (
        <NewsPanel />
      ) : tab === "pending" ? (
        pending.isLoading ? (
          <LoadingRows rows={5} />
        ) : pending.isError ? (
          <Callout tone="warn" title={bn ? "তালিকা আনা যায়নি" : "Could not load the queue"}>
            {bn ? "ব্যাকএন্ড চালু আছে কি না দেখুন, তারপর পাতা রিফ্রেশ করুন।" : "Check that the backend is running, then refresh."}
          </Callout>
        ) : pendingCount === 0 ? (
          <EmptyState message={bn ? "রিভিউ করার মতো কিছু নেই। নতুন খবর এলে এখানে দেখাবে।" : "Nothing to review. New items will appear here."} />
        ) : (
          <ol className="ruled rounded-md border border-line">
            {pending.data!.map((n) => (
              <PendingRow key={n.id} notice={n} />
            ))}
          </ol>
        )
      ) : sources.isLoading ? (
        <LoadingRows rows={2} />
      ) : (
        <ul className="ruled rounded-md border border-line">
          {(sources.data ?? []).map((s) => (
            <SourceRow key={s.id} source={s} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Gate({ icon: Icon, title, body, action }: { icon: React.ElementType; title: string; body: string; action: React.ReactNode }) {
  return (
    <div className="container flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
      <Icon className="mb-3 h-8 w-8 text-ink-mute" aria-hidden />
      <h1 className="lettering-semi text-2xl text-ink">{title}</h1>
      <p className="mt-1 text-ink-mute">{body}</p>
      <div className="mt-5">{action}</div>
    </div>
  );
}

const SEVERITIES: { id: NoticeSeverity; bn: string; en: string }[] = [
  { id: "INFO", bn: "সাধারণ", en: "Info" },
  { id: "WARNING", bn: "সতর্কতা", en: "Warning" },
  { id: "EMERGENCY", bn: "জরুরি", en: "Urgent" },
];

function PendingRow({ notice: n }: { notice: PendingNotice }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const ago = useRelativeTime();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(n.titleBn);
  const [severity, setSeverity] = useState<NoticeSeverity>(n.severity);
  const [pinned, setPinned] = useState(n.isPinned);
  const [approve, { isLoading: approving }] = useApproveNoticeMutation();
  const [reject, { isLoading: rejecting }] = useRejectNoticeMutation();
  const busy = approving || rejecting;

  const onApprove = async () => {
    try {
      await approve({
        id: n.id,
        severity,
        isPinned: pinned,
        ...(title.trim() && title.trim() !== n.titleBn ? { titleBn: title.trim() } : {}),
      }).unwrap();
      toast.success(bn ? "নোটিশবোর্ডে প্রকাশিত হয়েছে" : "Published to the noticeboard");
    } catch {
      toast.error(bn ? "প্রকাশ করা যায়নি" : "Could not publish");
    }
  };
  const onReject = async () => {
    try {
      await reject(n.id).unwrap();
    } catch {
      toast.error(bn ? "বাদ দেওয়া যায়নি" : "Could not reject");
    }
  };

  return (
    <li className={cn("px-4 py-4 sm:px-5", busy && "opacity-60")}>
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-mute">
        <span className="font-semibold text-ink-soft">{n.sourceOrganization}</span>
        <span aria-hidden>·</span>
        <time dateTime={n.publishedAt ?? n.createdAt}>{ago(n.publishedAt ?? n.createdAt)}</time>
        {n.actionUrl && (
          <>
            <span aria-hidden>·</span>
            <a href={n.actionUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-brand hover:underline">
              {bn ? "মূল সংবাদ" : "Source"}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          </>
        )}
      </p>

      {editing ? (
        <textarea
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          rows={2}
          maxLength={300}
          aria-label={bn ? "শিরোনাম" : "Title"}
          className="field mt-2 resize-y font-semibold"
          autoFocus
        />
      ) : (
        <h2 className="lettering-semi mt-1 text-xl text-ink">{title}</h2>
      )}
      {n.contentBn && !editing && <p className="mt-1 line-clamp-2 max-w-[75ch] text-[0.95rem] text-ink-soft">{n.contentBn}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="segmented" role="group" aria-label={bn ? "গুরুত্ব" : "Severity"}>
          {SEVERITIES.map((s) => (
            <button key={s.id} type="button" aria-pressed={severity === s.id} onClick={() => setSeverity(s.id)}>
              {bn ? s.bn : s.en}
            </button>
          ))}
        </div>
        <button type="button" className="chip" aria-pressed={pinned} onClick={() => setPinned((v) => !v)}>
          <Pin className="h-4 w-4" aria-hidden />
          {bn ? "পিন" : "Pin"}
        </button>
        <button type="button" className="chip" aria-pressed={editing} onClick={() => setEditing((v) => !v)}>
          <Pencil className="h-4 w-4" aria-hidden />
          {bn ? "শিরোনাম ঠিক করুন" : "Edit title"}
        </button>

        <div className="flex w-full gap-2 sm:ml-auto sm:w-auto">
          <button type="button" onClick={onReject} disabled={busy} className="btn-quiet flex-1 sm:flex-none">
            <X className="h-4 w-4" aria-hidden />
            {bn ? "বাদ দিন" : "Reject"}
          </button>
          <button type="button" onClick={onApprove} disabled={busy || !title.trim()} className="btn-primary flex-1 sm:flex-none">
            <Check className="h-4 w-4" aria-hidden />
            {bn ? "প্রকাশ করুন" : "Publish"}
          </button>
        </div>
      </div>
    </li>
  );
}

function SourceRow({ source: s }: { source: NoticeFeedSource }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const ago = useRelativeTime();
  const [update, { isLoading }] = useUpdateFeedSourceMutation();
  const toggle = (patch: { enabled?: boolean; autoPublish?: boolean }) =>
    update({ id: s.id, ...patch })
      .unwrap()
      .catch(() => toast.error(bn ? "পরিবর্তন করা যায়নি" : "Could not update"));

  return (
    <li className={cn("flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5", isLoading && "opacity-60")}>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{bn ? s.nameBn : s.name}</p>
        <p className="text-sm text-ink-mute">
          {bn ? "শেষবার আনা" : "Last fetched"}: {ago(s.lastRunAt)} · {bn ? "নতুন" : "new"} {toBnDigits(s.lastNewCount)} ·{" "}
          {bn ? "মোট" : "total"} {toBnDigits(s._count?.notices ?? 0)} · {bn ? `${toBnDigits(s.expireAfterDays)} দিন পর সরে যায়` : `expires after ${s.expireAfterDays} days`}
        </p>
        {s.lastError && (
          <p className="mt-1 text-sm font-semibold text-lal-700">
            {bn ? "সমস্যা" : "Error"}: {s.lastError}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="chip" aria-pressed={s.enabled} onClick={() => toggle({ enabled: !s.enabled })}>
          {s.enabled ? (bn ? "চালু" : "On") : bn ? "বন্ধ" : "Off"}
        </button>
        <button
          type="button"
          className="chip"
          aria-pressed={s.autoPublish}
          onClick={() => toggle({ autoPublish: !s.autoPublish })}
          title={bn ? "চালু করলে এই উৎসের সব প্রাসঙ্গিক খবর রিভিউ ছাড়াই প্রকাশ হবে" : "When on, every relevant item from this source publishes without review"}
        >
          {bn ? "সব অটো-প্রকাশ" : "Auto-publish all"}
        </button>
      </div>
    </li>
  );
}
