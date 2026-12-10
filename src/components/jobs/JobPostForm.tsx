"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, PenLine, ShieldAlert } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { Callout, PageBoard } from "@/components/sign";
import { useSubmitJobMutation, type JobSubmission } from "@/redux/features/jobs/jobsApi";
import { useGetAdInfoQuery } from "@/redux/features/sponsored/sponsoredApi";

const PHONE = /^[+0-9][0-9\s-]{5,19}$/;

/** Today and +90 days in Barishal time, as yyyy-mm-dd for the date input. */
function dateBounds() {
  const day = (offsetDays: number) =>
    new Date(Date.now() + 6 * 3_600_000 + offsetDays * 86_400_000).toISOString().slice(0, 10);
  return { min: day(0), max: day(90) };
}

type Form = Omit<JobSubmission, "vacancies"> & { vacancies: string };
const EMPTY: Form = {
  title: "",
  employer: "",
  location: "",
  description: "",
  salary: "",
  vacancies: "",
  deadline: "",
  howToApply: "",
  contactPhone: "",
  applyUrl: "",
  submitterName: "",
  submitterPhone: "",
  wantsHighlight: false,
};

export default function JobPostForm() {
  const { locale, formatCurrency } = useLocale();
  const bn = locale === "bn";
  const [form, setForm] = useState<Form>(EMPTY);
  const { data: adInfo } = useGetAdInfoQuery();

  // Arriving from the "highlight" offer on /jobs: start with the option ticked.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("highlight") === "1") setForm((f) => ({ ...f, wantsHighlight: true }));
  }, []);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submit, { isLoading }] = useSubmitJobMutation();
  const { min, max } = dateBounds();

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  function validate() {
    const e: Partial<Record<keyof Form, string>> = {};
    const need = bn ? "এটি লিখুন" : "Required";
    if (form.title.trim().length < 3) e.title = bn ? "পদের নাম লিখুন" : "Enter the job title";
    if (form.employer.trim().length < 2) e.employer = bn ? "প্রতিষ্ঠানের নাম লিখুন" : "Enter the employer's name";
    if (form.description.trim().length < 20)
      e.description = bn ? "কাজের বিবরণ অন্তত ২০ অক্ষরে লিখুন" : "Describe the job in at least 20 characters";
    if (!form.deadline) e.deadline = bn ? "শেষ তারিখ বেছে নিন" : "Choose the last date to apply";
    else if (form.deadline < min || form.deadline > max)
      e.deadline = bn ? "আজ থেকে ৯০ দিনের মধ্যে একটি তারিখ দিন" : "Pick a date within the next 90 days";
    if (form.howToApply.trim().length < 5) e.howToApply = need;
    if (!PHONE.test(form.contactPhone.trim())) e.contactPhone = bn ? "সঠিক ফোন নম্বর দিন" : "Enter a valid phone number";
    if (form.applyUrl && !/^https?:\/\//.test(form.applyUrl.trim()))
      e.applyUrl = bn ? "লিংক https:// দিয়ে শুরু করুন" : "Start the link with https://";
    if (form.vacancies && !(Number(form.vacancies) >= 1 && Number(form.vacancies) <= 500))
      e.vacancies = bn ? "১ থেকে ৫০০ এর মধ্যে সংখ্যা দিন" : "Enter a number from 1 to 500";
    if (form.submitterName.trim().length < 2) e.submitterName = need;
    if (!PHONE.test(form.submitterPhone.trim())) e.submitterPhone = bn ? "সঠিক ফোন নম্বর দিন" : "Enter a valid phone number";
    setErrors(e);
    const first = Object.keys(EMPTY).find((k) => k in e);
    if (first) requestAnimationFrame(() => document.getElementById(`f-${first}`)?.focus());
    return Object.keys(e).length === 0;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError(null);
    if (!validate()) return;
    try {
      await submit({
        ...form,
        vacancies: form.vacancies ? Number(form.vacancies) : undefined,
        contactPhone: form.contactPhone.trim(),
        submitterPhone: form.submitterPhone.trim(),
      }).unwrap();
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      const msg = err?.data?.message;
      setServerError(
        typeof msg === "string" && /too many/i.test(msg)
          ? bn
            ? "এক ঘণ্টায় অনেকগুলো পোস্ট পাঠানো হয়েছে। এক ঘণ্টা পরে আবার চেষ্টা করুন।"
            : "Too many posts sent this hour. Please try again in an hour."
          : bn
            ? "পাঠানো যায়নি। তথ্যগুলো দেখে আবার চেষ্টা করুন।"
            : "Couldn't send it. Check the details and try again."
      );
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="rounded-md border border-line px-5 py-8 text-center sm:px-8">
          <CheckCircle2 className="mx-auto h-10 w-10 text-brand" aria-hidden />
          <h1 className="lettering mt-3 text-3xl text-ink">{bn ? "পোস্ট পাঠানো হয়েছে" : "Your post has been sent"}</h1>
          <p className="mx-auto mt-2 max-w-[52ch] text-ink-soft">
            {bn
              ? "আমরা তথ্য যাচাই করে সাধারণত এক কর্মদিবসের মধ্যে প্রকাশ করি। প্রয়োজনে আপনার দেওয়া নম্বরে ফোন করব।"
              : "We check the details and usually publish within one working day. We may call the number you gave."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/jobs" className="btn-primary">{bn ? "চাকরির তালিকায় যান" : "Back to jobs"}</Link>
            <button type="button" className="btn-quiet" onClick={() => { setForm(EMPTY); setDone(false); }}>
              {bn ? "আরেকটি পোস্ট দিন" : "Post another job"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const field = (k: keyof Form, label: string, input: React.ReactNode, hint?: string) => (
    <div>
      <label htmlFor={`f-${k}`} className="mb-1 block text-sm font-semibold text-ink">{label}</label>
      {input}
      {errors[k] ? (
        <p id={`e-${k}`} className="mt-1 text-sm text-lal-700">{errors[k]}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-mute">{hint}</p>
      ) : null}
    </div>
  );
  const inputProps = (k: keyof Form) => ({
    id: `f-${k}`,
    value: form[k] as string,
    onChange: set(k),
    className: "field",
    "aria-invalid": !!errors[k] || undefined,
    "aria-describedby": errors[k] ? `e-${k}` : undefined,
  });
  const optional = bn ? " (ঐচ্ছিক)" : " (optional)";

  return (
    <div className="mx-auto max-w-3xl space-y-5 sm:space-y-6">
      <Link href="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        {bn ? "চাকরির তালিকা" : "All jobs"}
      </Link>
      <PageBoard
        icon={PenLine}
        title={bn ? "চাকরির বিজ্ঞাপন দিন" : "Post a job"}
        subtitle={
          bn
            ? "বরিশালের দোকান, প্রতিষ্ঠান বা অফিসের শূন্যপদ বিনামূল্যে পোস্ট করুন। যাচাইয়ের পর প্রকাশ হবে, আর শেষ তারিখের পর নিজে থেকেই সরে যাবে।"
            : "Post a vacancy at a Barishal shop, business or office for free. It goes up once we've checked it, and comes down after the deadline."
        }
      />

      <Callout tone="warn" icon={ShieldAlert} title={bn ? "আবেদনকারীর কাছে টাকা চাওয়া যাবে না" : "Don't ask applicants for money"}>
        {bn
          ? "জামানত, রেজিস্ট্রেশন বা প্রশিক্ষণ ফি চাওয়া পোস্ট প্রকাশ করা হয় না।"
          : "Posts that ask for a deposit, registration or training fee are not published."}
      </Callout>

      <form onSubmit={onSubmit} noValidate className="space-y-8">
        <fieldset className="space-y-4">
          <legend className="lettering-semi mb-1 text-xl text-ink">{bn ? "চাকরির তথ্য" : "About the job"}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("title", bn ? "পদের নাম" : "Job title", <input {...inputProps("title")} maxLength={120} placeholder={bn ? "যেমন: বিক্রয় প্রতিনিধি" : "e.g. Sales assistant"} />)}
            {field("employer", bn ? "প্রতিষ্ঠানের নাম" : "Employer", <input {...inputProps("employer")} maxLength={120} />)}
            {field("location", bn ? "কাজের জায়গা" + optional : "Location" + optional, <input {...inputProps("location")} maxLength={120} placeholder={bn ? "যেমন: সদর রোড, বরিশাল" : "e.g. Sadar Road, Barishal"} />)}
            {field("deadline", bn ? "আবেদনের শেষ তারিখ" : "Last date to apply", <input {...inputProps("deadline")} type="date" min={min} max={max} />)}
            {field("salary", bn ? "বেতন" + optional : "Salary" + optional, <input {...inputProps("salary")} maxLength={80} placeholder={bn ? "যেমন: ১২,০০০–১৫,০০০ টাকা" : "e.g. Tk 12,000–15,000"} />)}
            {field("vacancies", bn ? "পদ সংখ্যা" + optional : "Vacancies" + optional, <input {...inputProps("vacancies")} type="number" inputMode="numeric" min={1} max={500} />)}
          </div>
          {field(
            "description",
            bn ? "কাজের বিবরণ ও যোগ্যতা" : "Duties and requirements",
            <textarea {...inputProps("description")} rows={5} maxLength={2000} />,
            bn ? "কী কাজ, কাজের সময়, শিক্ষাগত যোগ্যতা ও অভিজ্ঞতা" : "What the work is, hours, education and experience needed"
          )}
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="lettering-semi mb-1 text-xl text-ink">{bn ? "কীভাবে আবেদন করবে" : "How to apply"}</legend>
          {field(
            "howToApply",
            bn ? "আবেদনের নিয়ম" : "Instructions",
            <textarea {...inputProps("howToApply")} rows={3} maxLength={500} placeholder={bn ? "যেমন: সিভি নিয়ে সকাল ১০টা–৫টায় দোকানে আসুন" : "e.g. Bring your CV to the shop, 10am–5pm"} />
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {field("contactPhone", bn ? "যোগাযোগের নম্বর (প্রকাশ হবে)" : "Contact number (shown publicly)", <input {...inputProps("contactPhone")} type="tel" inputMode="tel" maxLength={20} />)}
            {field("applyUrl", bn ? "অনলাইন আবেদনের লিংক" + optional : "Online application link" + optional, <input {...inputProps("applyUrl")} type="url" inputMode="url" maxLength={500} placeholder="https://" />)}
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="lettering-semi mb-1 text-xl text-ink">{bn ? "আপনার তথ্য" : "About you"}</legend>
          <p className="-mt-2 text-sm text-ink-mute">
            {bn ? "শুধু যাচাইয়ের জন্য। এই তথ্য প্রকাশ হবে না।" : "Only for checking the post. This is never shown publicly."}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("submitterName", bn ? "আপনার নাম" : "Your name", <input {...inputProps("submitterName")} maxLength={80} autoComplete="name" />)}
            {field("submitterPhone", bn ? "আপনার ফোন নম্বর" : "Your phone number", <input {...inputProps("submitterPhone")} type="tel" inputMode="tel" maxLength={20} autoComplete="tel" />)}
          </div>
          <label className="flex items-start gap-3 rounded-md border border-line px-4 py-3">
            <input type="checkbox" checked={!!form.wantsHighlight} onChange={set("wantsHighlight")} className="mt-1 h-4 w-4 accent-brand" />
            <span>
              <span className="font-semibold text-ink">{bn ? "তালিকার ওপরে হাইলাইট করতে চাই" : "I'd like this highlighted at the top"}</span>
              <span className="block text-sm text-ink-mute">
                {adInfo?.jobHighlightPrice !== undefined
                  ? bn
                    ? `${formatCurrency(adInfo.jobHighlightPrice)}, শেষ তারিখ পর্যন্ত তালিকার ওপরে। বিকাশে পেমেন্ট; যাচাইয়ের সময় ফোনে বিস্তারিত জানাব।`
                    : `${formatCurrency(adInfo.jobHighlightPrice)}, top of the list until the deadline. Paid by bKash; we'll explain when we call to check the post.`
                  : bn
                    ? "এটি পেইড সুবিধা (বিকাশে)। খরচ জানাতে আমরা আপনাকে ফোন করব।"
                    : "A paid option (by bKash). We'll call you with the price."}
              </span>
            </span>
          </label>
        </fieldset>

        {serverError && <Callout tone="urgent">{serverError}</Callout>}

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? (bn ? "পাঠানো হচ্ছে…" : "Sending…") : bn ? "যাচাইয়ের জন্য পাঠান" : "Send for review"}
          </button>
          <p className="text-sm text-ink-mute">{bn ? "পোস্ট করা বিনামূল্যে।" : "Posting is free."}</p>
        </div>
      </form>
    </div>
  );
}
