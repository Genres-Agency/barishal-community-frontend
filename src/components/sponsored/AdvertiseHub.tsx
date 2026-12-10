"use client";

import React, { useState } from "react";
import { BadgeCheck, BarChart3, CheckCircle2, Megaphone, MessageCircle, Send, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n";
import { telHref } from "@/lib/site";
import { Callout, PageBoard, SectionHead } from "@/components/sign";
import {
  AD_PLACEMENTS,
  type AdPlacement,
  PLACEMENT_LABELS,
  useCreateAdInquiryMutation,
  useGetAdInfoQuery,
} from "@/redux/features/sponsored/sponsoredApi";

const waHref = (n: string) => `https://wa.me/${n.replace(/[^0-9]/g, "").replace(/^0/, "880")}`;

export default function AdvertiseHub({ initialPlacement }: { initialPlacement?: string }) {
  const { locale, toBnDigits, formatCurrency } = useLocale();
  const bn = locale === "bn";
  const { data: info } = useGetAdInfoQuery();
  const [submit, { isLoading }] = useCreateAdInquiryMutation();

  const startPlacement = AD_PLACEMENTS.includes(initialPlacement as AdPlacement) ? (initialPlacement as AdPlacement) : "";
  const [form, setForm] = useState({ name: "", phone: "", businessName: "", placement: startPlacement as AdPlacement | "", message: "" });
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submit({
        name: form.name.trim(),
        phone: form.phone.trim(),
        businessName: form.businessName.trim(),
        placement: form.placement || undefined,
        message: form.message.trim() || undefined,
      }).unwrap();
      setSent(true);
    } catch (err: any) {
      const msg = err?.data?.message;
      toast.error(Array.isArray(msg) ? msg[0] : msg || (bn ? "পাঠানো যায়নি, আবার চেষ্টা করুন" : "Could not send, please try again"));
    }
  };

  const rules = [
    {
      icon: BadgeCheck,
      bn: "স্পষ্টভাবে \"বিজ্ঞাপন\" লেখা থাকবে। পাঠকের সাথে কোনো লুকোচুরি নয়।",
      en: "Always labelled \"Sponsored\". Nothing hidden from readers.",
    },
    {
      icon: ShieldCheck,
      bn: "শুধু আসল, যাচাই করা ব্যবসা। প্রতিটি তালিকায় সর্বোচ্চ ২টি বিজ্ঞাপন।",
      en: "Real, verified businesses only. At most 2 sponsored entries per list.",
    },
    {
      icon: BarChart3,
      bn: "মাস শেষে রিপোর্ট: কতজন দেখেছে, কতজন কল করেছে।",
      en: "Monthly report: how many saw your listing and how many called.",
    },
  ];

  const steps = bn
    ? [
        "নিচের ফর্ম পূরণ করুন বা হোয়াটসঅ্যাপে মেসেজ দিন।",
        "আমরা কল করে আপনার ব্যবসা যাচাই করব ও বিজ্ঞাপনের লেখা ঠিক করব।",
        info?.bkashNumber
          ? `বিকাশে ${toBnDigits(info.bkashNumber)} নম্বরে "সেন্ড মানি" করুন, ট্রানজ্যাকশন আইডি (TrxID) আমাদের জানান।`
          : "বিকাশে পেমেন্ট করুন। নম্বরটি কলে জানিয়ে দেওয়া হবে; ট্রানজ্যাকশন আইডি (TrxID) রেখে দিন।",
        "পেমেন্ট নিশ্চিত হলে ২৪ ঘণ্টার মধ্যে বিজ্ঞাপন চালু।",
      ]
    : [
        "Fill in the form below or message us on WhatsApp.",
        "We call you to verify your business and agree the ad text.",
        info?.bkashNumber
          ? `Send Money by bKash to ${info.bkashNumber} and share the transaction ID (TrxID).`
          : "Pay by bKash. We share the number on the call; keep your transaction ID (TrxID).",
        "Your listing goes live within 24 hours of payment.",
      ];

  return (
    <div className="space-y-8">
      <PageBoard
        icon={Megaphone}
        title={bn ? "বিজ্ঞাপন দিন" : "Advertise with us"}
        subtitle={
          bn
            ? "বরিশালের মানুষ এখানে ডাক্তার, পরীক্ষার খরচ, মিস্ত্রি আর দোকান খোঁজেন, এবং সরাসরি কল করেন। আপনার ব্যবসা থাকুক ঠিক সেই তালিকার ওপরে।"
            : "Barishal residents come here to find doctors, test prices, tradespeople and shops, and call them directly. Put your business at the top of that list."
        }
        actions={
          info?.whatsappNumber ? (
            <a href={waHref(info.whatsappNumber)} target="_blank" rel="noopener noreferrer" className="btn border border-white/60 bg-white text-brand hover:bg-brand-50">
              <MessageCircle className="h-4 w-4" aria-hidden />
              {bn ? "হোয়াটসঅ্যাপে কথা বলুন" : "Chat on WhatsApp"}
            </a>
          ) : undefined
        }
      />

      <ul className="grid gap-3 md:grid-cols-3">
        {rules.map((r) => (
          <li key={r.en} className="flex gap-3 rounded-md border border-line px-4 py-3.5">
            <r.icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
            <p className="text-sm text-ink-soft">{bn ? r.bn : r.en}</p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="ad-places">
        <SectionHead id="ad-places" icon={Wallet} title={bn ? "কোথায়, কত খরচ" : "Placements and prices"} />
        <div className="overflow-hidden rounded-md border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-paper-wash text-xs text-ink-mute">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">{bn ? "জায়গা" : "Placement"}</th>
                <th scope="col" className="hidden px-4 py-2.5 font-medium sm:table-cell">{bn ? "কোথায় দেখাবে" : "Where it shows"}</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">{bn ? "প্রতি মাসে" : "Per month"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {AD_PLACEMENTS.map((p) => (
                <tr key={p}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{bn ? PLACEMENT_LABELS[p].bn : PLACEMENT_LABELS[p].en}</p>
                    <p className="mt-0.5 text-xs text-ink-mute sm:hidden">{bn ? PLACEMENT_LABELS[p].whereBn : PLACEMENT_LABELS[p].whereEn}</p>
                  </td>
                  <td className="hidden px-4 py-3 text-ink-soft sm:table-cell">{bn ? PLACEMENT_LABELS[p].whereBn : PLACEMENT_LABELS[p].whereEn}</td>
                  <td className="tabular whitespace-nowrap px-4 py-3 text-right font-bold text-ink">
                    {info ? formatCurrency(info.prices[p]) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-ink-mute">
          {bn
            ? "রক্তদাতা, জরুরি নম্বর ও SBMCH পাতায় কোনো বিজ্ঞাপন নেওয়া হয় না।"
            : "We never sell ads on blood donor, emergency or SBMCH pages."}
        </p>
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="ad-steps">
          <SectionHead id="ad-steps" icon={CheckCircle2} title={bn ? "কীভাবে শুরু করবেন" : "How it works"} />
          <ol className="ruled rounded-md border border-line">
            {steps.map((s, i) => (
              <li key={i} className="flex gap-3 px-4 py-3.5">
                <span className="lettering tabular w-6 shrink-0 text-xl text-brand">{bn ? toBnDigits(i + 1) : i + 1}</span>
                <p className="text-ink-soft">{s}</p>
              </li>
            ))}
          </ol>
          {info?.whatsappNumber && (
            <p className="mt-3 text-sm text-ink-mute">
              {bn ? "সরাসরি কল করতে পারেন: " : "Or call us directly: "}
              <a href={telHref(info.whatsappNumber)} className="tabular font-semibold text-brand hover:underline">
                {toBnDigits(info.whatsappNumber)}
              </a>
            </p>
          )}
        </section>

        <section aria-labelledby="ad-form">
          <SectionHead id="ad-form" icon={Send} title={bn ? "যোগাযোগের অনুরোধ" : "Request a call"} />
          {sent ? (
            <Callout tone="info" icon={CheckCircle2} title={bn ? "অনুরোধ পেয়েছি" : "Request received"}>
              {bn
                ? "আমরা শিগগিরই আপনাকে কল করব। পেমেন্ট শুধু কলে কথা বলার পর করবেন।"
                : "We'll call you shortly. Only pay after we've spoken on the phone."}
            </Callout>
          ) : (
            <form onSubmit={onSubmit} className="space-y-3 rounded-md border border-line p-4 sm:p-5">
              <Field label={bn ? "আপনার নাম *" : "Your name *"}>
                <input className="field" required minLength={2} maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
              <Field label={bn ? "মোবাইল নম্বর *" : "Mobile number *"}>
                <input
                  className="field tabular"
                  type="tel"
                  inputMode="tel"
                  required
                  pattern="[+0-9][0-9\s\-]{5,19}"
                  placeholder="01XXX-XXXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </Field>
              <Field label={bn ? "ব্যবসা / চেম্বারের নাম *" : "Business or chamber name *"}>
                <input className="field" required minLength={2} maxLength={120} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
              </Field>
              <Field label={bn ? "কোথায় বিজ্ঞাপন দিতে চান" : "Where do you want to advertise"}>
                <select className="field" value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value as AdPlacement | "" })}>
                  <option value="">{bn ? "এখনো ঠিক করিনি" : "Not sure yet"}</option>
                  {AD_PLACEMENTS.map((p) => (
                    <option key={p} value={p}>
                      {bn ? PLACEMENT_LABELS[p].bn : PLACEMENT_LABELS[p].en}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={bn ? "কিছু জানাতে চাইলে" : "Anything else"}>
                <textarea className="field" rows={3} maxLength={1000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </Field>
              <button type="submit" className="btn-primary w-full" disabled={isLoading}>
                <Send className="h-4 w-4" aria-hidden />
                {isLoading ? (bn ? "পাঠানো হচ্ছে…" : "Sending…") : bn ? "অনুরোধ পাঠান" : "Send request"}
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}
