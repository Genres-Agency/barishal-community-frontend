"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AlertTriangle, ExternalLink, Pencil, Plus, RefreshCw, Star, Trash2, X } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Callout, EmptyState, LoadingRows } from "@/components/sign";
import { formatDay } from "@/components/jobs/JobsHub";
import {
  JOB_KIND_LABELS,
  useCreateJobFeedMutation,
  useCreateJobMutation,
  useDeleteJobFeedMutation,
  useDeleteJobMutation,
  useGetAdminJobsQuery,
  useGetJobFeedsQuery,
  useRunJobFeedsMutation,
  useUpdateJobFeedMutation,
  useUpdateJobMutation,
  type AdminJob,
  type AdminJobInput,
  type JobFeed,
  type JobKind,
  type JobStatus,
} from "@/redux/features/jobs/jobsApi";

type View = "PENDING" | "PUBLISHED" | "REJECTED" | "feeds";

const errMsg = (e: any, fallback: string) => {
  const m = e?.data?.message;
  return Array.isArray(m) ? m[0] : m || fallback;
};

const FLAG_LABELS: Record<string, { bn: string; en: string }> = {
  "mentions-fee": { bn: "টাকা বা ফি চাওয়ার কথা আছে, সাবধানে দেখুন", en: "Mentions a fee or deposit: check carefully" },
  "wants-highlight": { bn: "হাইলাইট চান (পেইড): ফোন করে দাম জানান", en: "Wants a paid highlight: call with the price" },
};

/** Job board review: approve imported circulars and employer posts, manage highlights and feeds. */
export default function JobsPanel() {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const [view, setView] = useState<View>("PENDING");
  const [creating, setCreating] = useState(false);
  const pendingQ = useGetAdminJobsQuery({ status: "PENDING" }, { pollingInterval: 10 * 60_000 });
  const pendingCount = pendingQ.data?.length ?? 0;

  const views: { id: View; label: string; count?: number }[] = [
    { id: "PENDING", label: bn ? "রিভিউ বাকি" : "To review", count: pendingCount },
    { id: "PUBLISHED", label: bn ? "প্রকাশিত" : "Published" },
    { id: "REJECTED", label: bn ? "বাতিল" : "Rejected" },
    { id: "feeds", label: bn ? "সরকারি বিজ্ঞপ্তির উৎস" : "Circular feeds" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="segmented max-w-full overflow-x-auto" role="group" aria-label={bn ? "চাকরি বিভাগ" : "Job sections"}>
          {views.map((v) => (
            <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)} className="whitespace-nowrap">
              {v.label}
              {!!v.count && <span className="tabular text-xs opacity-80">{toBnDigits(v.count)}</span>}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/jobs" className="btn-quiet" target="_blank">
            <ExternalLink className="h-4 w-4" aria-hidden />
            {bn ? "চাকরির পাতা" : "Jobs page"}
          </Link>
          <button type="button" className="btn-primary" onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" aria-hidden />
            {bn ? "নতুন চাকরি" : "New job"}
          </button>
        </div>
      </div>

      {creating && <JobEditor onDone={() => setCreating(false)} />}

      {view === "feeds" ? <FeedsView /> : <JobList status={view} />}
    </div>
  );
}

function JobList({ status }: { status: JobStatus }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const { data, isLoading, isError } = useGetAdminJobsQuery({ status });

  if (isLoading) return <LoadingRows rows={4} />;
  if (isError)
    return (
      <Callout tone="warn" title={bn ? "তালিকা আনা যায়নি" : "Could not load the list"}>
        {bn ? "ব্যাকএন্ড চালু আছে কি না দেখুন, তারপর পাতা রিফ্রেশ করুন।" : "Check that the backend is running, then refresh."}
      </Callout>
    );
  if (!data?.length)
    return (
      <EmptyState
        message={
          status === "PENDING"
            ? bn
              ? "রিভিউ করার মতো কিছু নেই। নতুন বিজ্ঞপ্তি বা পোস্ট এলে এখানে দেখাবে।"
              : "Nothing to review. New circulars and posts will appear here."
            : bn
              ? "এখানে কিছু নেই"
              : "Nothing here"
        }
      />
    );

  return (
    <ol className="ruled rounded-md border border-line">
      {data.map((j) => (
        <JobAdminRow key={j.id} job={j} />
      ))}
    </ol>
  );
}

function JobAdminRow({ job }: { job: AdminJob }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [editing, setEditing] = useState(false);
  const [update, { isLoading: saving }] = useUpdateJobMutation();
  const [remove] = useDeleteJobMutation();

  const setStatus = (status: JobStatus) => {
    if (status === "PUBLISHED" && !job.employer.trim()) {
      toast.error(bn ? "প্রকাশের আগে প্রতিষ্ঠানের নাম লিখুন" : "Add the employer before publishing");
      setEditing(true);
      return;
    }
    update({ id: job.id, status })
      .unwrap()
      .then(() => toast.success(status === "PUBLISHED" ? (bn ? "প্রকাশিত" : "Published") : bn ? "সরানো হয়েছে" : "Moved"))
      .catch((e) => toast.error(errMsg(e, bn ? "পরিবর্তন হয়নি" : "Could not update")));
  };

  const toggleHighlight = () => {
    let paymentRef = job.paymentRef;
    if (!job.highlighted) {
      const ref = window.prompt(bn ? "বিকাশ ট্রানজেকশন আইডি (TrxID)" : "bKash transaction ID (TrxID)", job.paymentRef ?? "");
      if (ref === null) return;
      paymentRef = ref.trim() || null;
    }
    update({ id: job.id, highlighted: !job.highlighted, paymentRef })
      .unwrap()
      .catch((e) => toast.error(errMsg(e, bn ? "পরিবর্তন হয়নি" : "Could not update")));
  };

  const onDelete = () => {
    if (!window.confirm(bn ? `“${job.title}” মুছে ফেলবেন? এটি ফেরানো যাবে না।` : `Delete “${job.title}”? This can't be undone.`)) return;
    remove(job.id)
      .unwrap()
      .then(() => toast.success(bn ? "মুছে ফেলা হয়েছে" : "Deleted"))
      .catch((e) => toast.error(errMsg(e, bn ? "মোছা যায়নি" : "Could not delete")));
  };

  if (editing) return <li className="p-4"><JobEditor job={job} onDone={() => setEditing(false)} /></li>;

  return (
    <li className={cn("space-y-2 px-4 py-4", job.highlighted && "bg-brand-50")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-[1_1_16rem]">
          <p className="mb-1 flex flex-wrap items-center gap-x-2 text-xs">
            <span className="font-semibold text-brand">{JOB_KIND_LABELS[job.kind][bn ? "bn" : "en"]}</span>
            <span className="text-ink-mute">
              {job.feedSource ? (bn ? `স্বয়ংক্রিয়: ${job.feedSource.name}` : `Imported: ${job.feedSource.name}`) : job.submitterName ? (bn ? "জনসাধারণের পোস্ট" : "Public post") : bn ? "অ্যাডমিন" : "Admin"}
            </span>
            {job.highlighted && <span className="inline-flex items-center gap-1 font-semibold text-ink"><Star className="h-3.5 w-3.5" aria-hidden />{bn ? "হাইলাইট" : "Highlighted"}{job.paymentRef ? ` · ${job.paymentRef}` : ""}</span>}
            {job.expired && <span className="font-semibold text-lal-700">{bn ? "মেয়াদ শেষ" : "Expired"}</span>}
          </p>
          <p className="font-semibold text-ink">{job.title}</p>
          <p className="text-sm text-ink-mute">
            {job.employer || <span className="text-lal-700">{bn ? "প্রতিষ্ঠানের নাম নেই" : "No employer yet"}</span>}
            {job.location && ` · ${job.location}`}
            {" · "}
            {job.deadline ? (bn ? `শেষ ${formatDay(job.deadline, bn)}` : `Apply by ${formatDay(job.deadline, bn)}`) : bn ? "শেষ তারিখ নেই" : "No deadline"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {job.status !== "PUBLISHED" && (
            <button type="button" className="btn-primary" disabled={saving} onClick={() => setStatus("PUBLISHED")}>
              {bn ? "প্রকাশ করুন" : "Publish"}
            </button>
          )}
          {job.status === "PUBLISHED" && (
            <button type="button" className="btn-quiet" disabled={saving} onClick={toggleHighlight}>
              <Star className="h-4 w-4" aria-hidden />
              {job.highlighted ? (bn ? "হাইলাইট সরান" : "Remove highlight") : bn ? "হাইলাইট" : "Highlight"}
            </button>
          )}
          <button type="button" className="btn-quiet" onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" aria-hidden />
            {bn ? "সম্পাদনা" : "Edit"}
          </button>
          {job.status !== "REJECTED" ? (
            <button type="button" className="btn-quiet" disabled={saving} onClick={() => setStatus("REJECTED")}>
              <X className="h-4 w-4" aria-hidden />
              {job.status === "PUBLISHED" ? (bn ? "সরিয়ে নিন" : "Take down") : bn ? "বাতিল" : "Reject"}
            </button>
          ) : (
            <button type="button" className="btn-quiet" onClick={onDelete} aria-label={bn ? "মুছুন" : "Delete"}>
              <Trash2 className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      {job.flags.length > 0 && (
        <ul className="space-y-1">
          {job.flags.map((f) => (
            <li key={f} className={cn("flex items-center gap-1.5 text-sm font-semibold", f === "mentions-fee" ? "text-lal-700" : "text-marigold-800")}>
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
              {FLAG_LABELS[f]?.[bn ? "bn" : "en"] ?? f}
            </li>
          ))}
        </ul>
      )}
      {job.description && <p className="line-clamp-3 max-w-[80ch] whitespace-pre-line text-sm text-ink-soft">{job.description}</p>}
      <p className="flex flex-wrap gap-x-4 text-xs text-ink-mute">
        {job.submitterName && <span>{bn ? "পাঠিয়েছেন: " : "Sent by: "}{job.submitterName} · <a className="tabular text-brand hover:underline" href={`tel:${job.submitterPhone}`}>{job.submitterPhone}</a></span>}
        {job.contactPhone && <span>{bn ? "যোগাযোগ: " : "Contact: "}<span className="tabular">{job.contactPhone}</span></span>}
        {job.sourceUrl && <a className="text-brand hover:underline" href={job.sourceUrl} target="_blank" rel="noopener noreferrer">{bn ? "মূল খবর" : "Original article"}{job.sourceName ? ` (${job.sourceName})` : ""}</a>}
      </p>
    </li>
  );
}

const toDateInput = (iso: string | null | undefined) =>
  iso ? new Date(new Date(iso).getTime() + 6 * 3_600_000).toISOString().slice(0, 10) : "";

function JobEditor({ job, onDone }: { job?: AdminJob; onDone: () => void }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [create, { isLoading: creating }] = useCreateJobMutation();
  const [update, { isLoading: updating }] = useUpdateJobMutation();
  const [f, setF] = useState({
    kind: (job?.kind ?? "GOVERNMENT") as JobKind,
    title: job?.title ?? "",
    employer: job?.employer ?? "",
    location: job?.location ?? "",
    deadline: toDateInput(job?.deadline),
    vacancies: job?.vacancies ? String(job.vacancies) : "",
    salary: job?.salary ?? "",
    contactPhone: job?.contactPhone ?? "",
    applyUrl: job?.applyUrl ?? "",
    description: job?.description ?? "",
    howToApply: job?.howToApply ?? "",
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const save = async (publish: boolean) => {
    if (publish && !f.employer.trim()) {
      toast.error(bn ? "প্রকাশের আগে প্রতিষ্ঠানের নাম লিখুন" : "Add the employer before publishing");
      return;
    }
    const body: AdminJobInput = {
      kind: f.kind,
      title: f.title.trim(),
      employer: f.employer.trim(),
      location: f.location.trim() || null,
      deadline: f.deadline ? `${f.deadline}T00:00:00.000Z` : null,
      vacancies: f.vacancies ? Number(f.vacancies) : null,
      salary: f.salary.trim() || null,
      contactPhone: f.contactPhone.trim() || null,
      applyUrl: f.applyUrl.trim() || null,
      description: f.description.trim() || null,
      howToApply: f.howToApply.trim() || null,
      ...(publish ? { status: "PUBLISHED" as const } : job ? {} : { status: "PENDING" as const }),
    };
    try {
      if (job) await update({ id: job.id, ...body }).unwrap();
      else await create(body).unwrap();
      toast.success(publish ? (bn ? "প্রকাশিত" : "Published") : bn ? "সংরক্ষিত" : "Saved");
      onDone();
    } catch (e) {
      toast.error(errMsg(e, bn ? "সংরক্ষণ হয়নি" : "Could not save"));
    }
  };

  const label = (text: string, node: React.ReactNode, className?: string) => (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-sm font-semibold text-ink">{text}</span>
      {node}
    </label>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save(true);
      }}
      className="space-y-4 rounded-md border border-line-strong bg-paper p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="lettering-semi text-xl text-ink">{job ? (bn ? "চাকরি সম্পাদনা" : "Edit job") : bn ? "নতুন চাকরি" : "New job"}</p>
        <button type="button" className="btn-quiet" onClick={onDone} aria-label={bn ? "বন্ধ করুন" : "Close"}>
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {label(bn ? "ধরন" : "Type", (
          <select className="field" value={f.kind} onChange={set("kind")}>
            <option value="GOVERNMENT">{JOB_KIND_LABELS.GOVERNMENT[bn ? "bn" : "en"]}</option>
            <option value="LOCAL">{JOB_KIND_LABELS.LOCAL[bn ? "bn" : "en"]}</option>
          </select>
        ))}
        {label(bn ? "আবেদনের শেষ তারিখ" : "Last date to apply", <input className="field" type="date" value={f.deadline} onChange={set("deadline")} />)}
        {label(bn ? "পদের নাম / শিরোনাম" : "Title", <input className="field" required minLength={3} maxLength={200} value={f.title} onChange={set("title")} />, "sm:col-span-2")}
        {label(bn ? "প্রতিষ্ঠান" : "Employer", <input className="field" maxLength={160} value={f.employer} onChange={set("employer")} placeholder={bn ? "যেমন: বাংলাদেশ সেনাবাহিনী" : "e.g. Bangladesh Army"} />)}
        {label(bn ? "জায়গা" : "Location", <input className="field" maxLength={120} value={f.location} onChange={set("location")} />)}
        {label(bn ? "পদ সংখ্যা" : "Vacancies", <input className="field tabular" type="number" min={1} value={f.vacancies} onChange={set("vacancies")} />)}
        {label(bn ? "বেতন" : "Salary", <input className="field" maxLength={80} value={f.salary} onChange={set("salary")} />)}
        {label(bn ? "যোগাযোগের নম্বর" : "Contact number", <input className="field tabular" type="tel" maxLength={20} value={f.contactPhone} onChange={set("contactPhone")} />)}
        {label(bn ? "আবেদন বা বিজ্ঞপ্তির লিংক" : "Application or circular link", <input className="field" type="url" maxLength={500} value={f.applyUrl} onChange={set("applyUrl")} />)}
        {label(bn ? "বিবরণ" : "Description", <textarea className="field" rows={4} maxLength={3000} value={f.description} onChange={set("description")} />, "sm:col-span-2")}
        {label(bn ? "কীভাবে আবেদন করবে" : "How to apply", <textarea className="field" rows={2} maxLength={1000} value={f.howToApply} onChange={set("howToApply")} />, "sm:col-span-2")}
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        {job?.status !== "PUBLISHED" && (
          <button type="submit" className="btn-primary" disabled={creating || updating}>
            {bn ? "সংরক্ষণ ও প্রকাশ" : "Save and publish"}
          </button>
        )}
        <button type="button" className={job?.status === "PUBLISHED" ? "btn-primary" : "btn-quiet"} disabled={creating || updating} onClick={() => void save(false)}>
          {bn ? "শুধু সংরক্ষণ" : "Save only"}
        </button>
      </div>
    </form>
  );
}

function FeedsView() {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const { data, isLoading } = useGetJobFeedsQuery();
  const [run, { isLoading: running }] = useRunJobFeedsMutation();
  const [create, { isLoading: adding }] = useCreateJobFeedMutation();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");

  const onRun = async () => {
    try {
      const r = await run().unwrap();
      const created = Array.isArray(r) ? r.reduce((n, x) => n + x.created, 0) : 0;
      toast.success(bn ? `${toBnDigits(created)}টি নতুন বিজ্ঞপ্তি রিভিউতে এসেছে` : `${created} new circular(s) waiting for review`);
    } catch (e) {
      toast.error(errMsg(e, bn ? "আনা যায়নি" : "Could not fetch"));
    }
  };

  const onAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await create({ name: name.trim(), url: url.trim() }).unwrap();
      setName("");
      setUrl("");
      toast.success(bn ? "উৎস যোগ হয়েছে" : "Feed added");
    } catch (err) {
      toast.error(errMsg(err, bn ? "যোগ করা যায়নি" : "Could not add"));
    }
  };

  return (
    <div className="space-y-5">
      <Callout tone="info">
        {bn
          ? "এই উৎসগুলো থেকে প্রতি ৩ ঘণ্টায় নিয়োগের খবর আসে। কিছুই নিজে থেকে প্রকাশ হয় না: প্রতিটি বিজ্ঞপ্তি ‘রিভিউ বাকি’তে যায়, প্রতিষ্ঠানের নাম ও শেষ তারিখ বসিয়ে প্রকাশ করুন।"
          : "Hiring news arrives from these feeds every 3 hours. Nothing publishes itself: each item goes to ‘To review’, where you add the employer and deadline, then publish."}
      </Callout>
      <div className="flex justify-end">
        <button type="button" className="btn-quiet" onClick={onRun} disabled={running}>
          <RefreshCw className={cn("h-4 w-4", running && "animate-spin")} aria-hidden />
          {running ? (bn ? "আনা হচ্ছে…" : "Fetching…") : bn ? "এখনই নতুন বিজ্ঞপ্তি আনুন" : "Fetch now"}
        </button>
      </div>
      {isLoading ? (
        <LoadingRows rows={2} />
      ) : (
        <ul className="ruled rounded-md border border-line">
          {(data ?? []).map((feed) => (
            <FeedRow key={feed.id} feed={feed} />
          ))}
        </ul>
      )}
      <form onSubmit={onAdd} className="grid gap-3 rounded-md border border-line p-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">{bn ? "নাম" : "Name"}</span>
          <input className="field" required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-ink">{bn ? "RSS লিংক" : "RSS URL"}</span>
          <input className="field" type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
        </label>
        <button type="submit" className="btn-primary" disabled={adding}>
          <Plus className="h-4 w-4" aria-hidden />
          {bn ? "উৎস যোগ করুন" : "Add feed"}
        </button>
      </form>
    </div>
  );
}

function FeedRow({ feed }: { feed: JobFeed }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const [update] = useUpdateJobFeedMutation();
  const [remove] = useDeleteJobFeedMutation();
  const when = feed.lastRunAt ? new Date(feed.lastRunAt).toLocaleString(bn ? "bn-BD" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" }) : null;

  return (
    <li className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
      <div className="min-w-0 flex-[1_1_16rem]">
        <p className={cn("font-semibold", feed.enabled ? "text-ink" : "text-ink-faint")}>{feed.name}</p>
        <p className="text-xs text-ink-mute">
          {when ? (bn ? `শেষ চালানো: ${when} · নতুন ${toBnDigits(feed.lastNewCount)}টি` : `Last run: ${when} · ${feed.lastNewCount} new`) : bn ? "এখনো চালানো হয়নি" : "Not run yet"}
        </p>
        {feed.lastError && <p className="text-xs font-semibold text-lal-700">{bn ? "সমস্যা: " : "Error: "}{feed.lastError}</p>}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn-quiet"
          onClick={() => update({ id: feed.id, enabled: !feed.enabled }).unwrap().catch((e) => toast.error(errMsg(e, bn ? "পরিবর্তন হয়নি" : "Could not update")))}
        >
          {feed.enabled ? (bn ? "বন্ধ করুন" : "Turn off") : bn ? "চালু করুন" : "Turn on"}
        </button>
        <button
          type="button"
          className="btn-quiet"
          aria-label={bn ? "উৎস মুছুন" : "Delete feed"}
          onClick={() => {
            if (!window.confirm(bn ? `“${feed.name}” উৎসটি মুছবেন?` : `Delete the feed “${feed.name}”?`)) return;
            remove(feed.id).unwrap().catch((e) => toast.error(errMsg(e, bn ? "মোছা যায়নি" : "Could not delete")));
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </li>
  );
}
