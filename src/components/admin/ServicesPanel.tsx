"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { BadgeCheck, ExternalLink, Pencil, Plus, Siren } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { EmptyState, LoadingRows, SearchField } from "@/components/sign";
import { DIRECTORY_ICON_NAMES } from "@/lib/directory-icons";
import { DeleteButton, RecordForm, VerifyBadge, errMsg, verifyOptions, type Field } from "./RecordKit";
import { useAdminRecordSaveMutation, useAdminRecordsQuery } from "@/redux/features/admin/adminRecordsApi";
import { useGetMerchantCategoriesQuery, useGetServiceCategoriesQuery } from "@/redux/features/services/servicesApi";

type View = "providers" | "merchants" | "provider-cats" | "merchant-cats" | "reports";
const BASE = "services-directory/admin";

/** Admin: tradespeople (including self-registrations waiting for a call), shops, their categories, and error reports. */
export default function ServicesPanel() {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const [view, setView] = useState<View>("providers");
  const { data: providers = [] } = useAdminRecordsQuery(`${BASE}/providers`);
  const { data: reports = [] } = useAdminRecordsQuery(`${BASE}/reports`);
  const waiting = providers.filter((p) => p.verificationStatus === "PENDING_REVIEW").length;
  const openReports = reports.filter((r) => r.status === "PENDING").length;

  const views: { id: View; label: string; count?: number }[] = [
    { id: "providers", label: bn ? "মিস্ত্রি ও কারিগর" : "Tradespeople", count: waiting },
    { id: "merchants", label: bn ? "দোকান" : "Shops" },
    { id: "provider-cats", label: bn ? "কারিগরের ধরন" : "Trade types" },
    { id: "merchant-cats", label: bn ? "দোকানের ধরন" : "Shop types" },
    { id: "reports", label: bn ? "ভুল তথ্যের রিপোর্ট" : "Error reports", count: openReports },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="segmented max-w-full overflow-x-auto" role="group" aria-label={bn ? "সেবা বিভাগ" : "Services sections"}>
          {views.map((v) => (
            <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)} className="whitespace-nowrap">
              {v.label}
              {!!v.count && <span className="tabular text-xs opacity-80">{toBnDigits(v.count)}</span>}
            </button>
          ))}
        </div>
        <Link href="/services" className="btn-quiet" target="_blank">
          <ExternalLink className="h-4 w-4" aria-hidden />
          {bn ? "সেবার পাতা" : "Services page"}
        </Link>
      </div>
      {view === "providers" && <ProvidersView />}
      {view === "merchants" && <MerchantsView />}
      {view === "provider-cats" && <CategoriesView kind="service" />}
      {view === "merchant-cats" && <CategoriesView kind="merchant" />}
      {view === "reports" && <ReportsView />}
    </div>
  );
}

/* ---------------------------- Listings ---------------------------- */

type Kind = "provider" | "merchant";

function useListingFields(kind: Kind): Field[] {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const { data: sCats = [] } = useGetServiceCategoriesQuery();
  const { data: mCats = [] } = useGetMerchantCategoriesQuery();
  return useMemo(() => {
    const cats = (kind === "provider" ? sCats : mCats).map((c) => ({ value: String(c.id), label: bn ? c.nameBn : c.name }));
    const common: Field[] = [
      { key: "nameBn", label: bn ? "নাম (বাংলা)" : "Name (Bangla)", required: true },
      { key: "name", label: bn ? "নাম (ইংরেজি)" : "Name (English)", required: true },
      { key: "categoryId", label: bn ? "ধরন" : "Category", type: "select", required: true, options: cats },
      {
        key: "verificationStatus",
        label: bn ? "যাচাইয়ের অবস্থা" : "Verification",
        type: "select",
        required: true,
        options: verifyOptions(bn),
        hint: bn ? "\"যাচাই বাকি\" ও \"বাতিল\" তালিকায় দেখায় না।" : "\"To check\" and \"Rejected\" are not shown publicly.",
      },
      { key: "areaBn", label: bn ? "এলাকা (বাংলা)" : "Area (Bangla)", required: true },
      { key: "area", label: bn ? "এলাকা (ইংরেজি)" : "Area (English)", required: true },
    ];
    if (kind === "provider") {
      return [
        ...common,
        { key: "phone", label: bn ? "ফোন" : "Phone", type: "tel", required: true },
        { key: "whatsapp", label: "WhatsApp", type: "tel" },
        { key: "addressBn", label: bn ? "ঠিকানা (বাংলা)" : "Address (Bangla)" },
        { key: "address", label: bn ? "ঠিকানা (ইংরেজি)" : "Address (English)" },
        { key: "experienceYears", label: bn ? "অভিজ্ঞতা (বছর)" : "Experience (years)", type: "number" },
        { key: "isEmergency", label: bn ? "২৪/৭ জরুরি সেবা দেন" : "Offers 24/7 emergency service", type: "checkbox" },
        { key: "pricingNoteBn", label: bn ? "মজুরি (বাংলা)" : "Rates (Bangla)", wide: true },
        { key: "descriptionBn", label: bn ? "কী কাজ করেন (বাংলা)" : "What they do (Bangla)", type: "textarea", wide: true },
        { key: "descriptionEn", label: bn ? "কী কাজ করেন (ইংরেজি)" : "What they do (English)", type: "textarea", wide: true },
        { key: "dataSource", label: bn ? "তথ্যের উৎস" : "Source of the information", wide: true },
      ];
    }
    return [
      ...common,
      { key: "phone", label: bn ? "ফোন" : "Phone", type: "tel" },
      { key: "isFeatured", label: bn ? "ঐতিহ্যবাহী (আগে দেখাবে)" : "Heritage (shown first)", type: "checkbox" },
      { key: "addressBn", label: bn ? "ঠিকানা (বাংলা)" : "Address (Bangla)", required: true },
      { key: "address", label: bn ? "ঠিকানা (ইংরেজি)" : "Address (English)", required: true },
      { key: "openingHoursBn", label: bn ? "খোলার সময় (বাংলা)" : "Opening hours (Bangla)" },
      { key: "openingHoursEn", label: bn ? "খোলার সময় (ইংরেজি)" : "Opening hours (English)" },
      { key: "taglineBn", label: bn ? "এক লাইনে পরিচয় (বাংলা)" : "One-line intro (Bangla)", wide: true },
      { key: "specialtiesBn", label: bn ? "বিশেষ জিনিস (বাংলা)" : "Known for (Bangla)", wide: true },
      { key: "dataSource", label: bn ? "তথ্যের উৎস" : "Source of the information", wide: true },
    ];
  }, [kind, bn, sCats, mCats]);
}

function ListingsView({ kind }: { kind: Kind }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const path = `${BASE}/${kind === "provider" ? "providers" : "merchants"}`;
  const { data = [], isLoading } = useAdminRecordsQuery(path);
  const fields = useListingFields(kind);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [save] = useAdminRecordSaveMutation();

  const list = data.filter((r) => {
    const s = q.trim().toLowerCase();
    return !s || [r.name, r.nameBn, r.area, r.areaBn, r.phone, r.category?.nameBn].some((x: string | null) => x?.toLowerCase().includes(s));
  });
  const verify = async (id: number, status: "VERIFIED" | "REJECTED") => {
    try {
      await save({ path: `${path}/${id}`, method: "PATCH", body: { verificationStatus: status } }).unwrap();
      toast.success(status === "VERIFIED" ? (bn ? "তালিকায় প্রকাশ হয়েছে" : "Published") : bn ? "বাতিল করা হয়েছে" : "Rejected");
    } catch (e) {
      toast.error(errMsg(e, bn ? "হয়নি" : "Failed"));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchField id={`svc-admin-${kind}`} value={q} onChange={setQ} placeholder={bn ? "নাম, এলাকা বা ফোন" : "Name, area or phone"} className="max-w-md flex-1" />
        <button type="button" className="btn-primary" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden />
          {kind === "provider" ? (bn ? "নতুন কারিগর" : "New tradesperson") : bn ? "নতুন দোকান" : "New shop"}
        </button>
      </div>
      {kind === "provider" && (
        <p className="text-sm text-ink-soft">
          {bn
            ? "নিজে আবেদন করা কারিগররা \"যাচাই বাকি\" অবস্থায় আসেন। ফোন করে মিলিয়ে নিয়ে প্রকাশ করুন।"
            : "Self-registered tradespeople arrive as \"To check\". Call them, then publish."}
        </p>
      )}
      {editing === "new" && (
        <RecordForm title={bn ? "নতুন" : "New"} fields={fields} record={{ verificationStatus: "VERIFIED" }} path={path} method="POST" onDone={() => setEditing(null)} />
      )}
      {isLoading ? (
        <LoadingRows rows={5} />
      ) : list.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="ruled overflow-hidden rounded-md border border-line">
          {list.map((r) =>
            editing === r.id ? (
              <li key={r.id} className="p-3">
                <RecordForm title={bn ? "সম্পাদনা" : "Edit"} fields={fields} record={r} path={`${path}/${r.id}`} method="PATCH" onDone={() => setEditing(null)} />
              </li>
            ) : (
              <li key={r.id} className={cn("flex flex-wrap items-center gap-3 bg-paper px-4 py-3 sm:px-5", r.verificationStatus === "PENDING_REVIEW" && "bg-marigold-50/60")}>
                <div className="min-w-0 flex-[1_1_16rem]">
                  <p className="flex flex-wrap items-center gap-2 font-bold text-ink">
                    {bn ? r.nameBn : r.name}
                    {r.isEmergency && <Siren className="h-4 w-4 text-lal" aria-label="24/7" />}
                    <VerifyBadge status={r.verificationStatus} />
                  </p>
                  <p className="tabular text-sm text-ink-mute">
                    {bn ? r.category?.nameBn : r.category?.name} · {bn ? r.areaBn : r.area}
                    {r.phone ? ` · ${r.phone}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {r.verificationStatus !== "VERIFIED" && (
                    <button type="button" className="btn-primary" onClick={() => verify(r.id, "VERIFIED")}>
                      <BadgeCheck className="h-4 w-4" aria-hidden />
                      {bn ? "যাচাই করে প্রকাশ" : "Verify & publish"}
                    </button>
                  )}
                  {r.verificationStatus === "PENDING_REVIEW" && (
                    <button type="button" className="btn-quiet" onClick={() => verify(r.id, "REJECTED")}>
                      {bn ? "বাতিল" : "Reject"}
                    </button>
                  )}
                  <button type="button" className="btn-quiet" onClick={() => setEditing(r.id)}>
                    <Pencil className="h-4 w-4" aria-hidden />
                    {bn ? "সম্পাদনা" : "Edit"}
                  </button>
                  <DeleteButton path={`${path}/${r.id}`} label={bn ? "তালিকা" : "Listing"} />
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}

const ProvidersView = () => <ListingsView kind="provider" />;
const MerchantsView = () => <ListingsView kind="merchant" />;

/* --------------------------- Categories --------------------------- */

function CategoriesView({ kind }: { kind: "service" | "merchant" }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const sQ = useGetServiceCategoriesQuery(undefined, { skip: kind !== "service" });
  const mQ = useGetMerchantCategoriesQuery(undefined, { skip: kind !== "merchant" });
  const isLoading = kind === "service" ? sQ.isLoading : mQ.isLoading;
  const rows = (kind === "service" ? sQ.data : mQ.data) ?? [];
  const path = `${BASE}/${kind === "service" ? "service-categories" : "merchant-categories"}`;
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const fields: Field[] = [
    { key: "nameBn", label: bn ? "নাম (বাংলা)" : "Name (Bangla)", required: true },
    { key: "name", label: bn ? "নাম (ইংরেজি)" : "Name (English)", required: true },
    { key: "slug", label: bn ? "স্লাগ (লিংকের জন্য)" : "Slug (for links)", required: true, hint: "e.g. electrician" },
    { key: "icon", label: bn ? "আইকন" : "Icon", type: "select", options: DIRECTORY_ICON_NAMES.map((i) => ({ value: i, label: i })) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" className="btn-primary" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden />
          {bn ? "নতুন ধরন" : "New category"}
        </button>
      </div>
      {editing === "new" && <RecordForm title={bn ? "নতুন ধরন" : "New category"} fields={fields} path={path} method="POST" onDone={() => setEditing(null)} />}
      {isLoading ? (
        <LoadingRows rows={4} />
      ) : (
        <ul className="ruled overflow-hidden rounded-md border border-line">
          {rows.map((c) => {
            const n = ("providerCount" in c ? c.providerCount : (c as { merchantCount?: number }).merchantCount) ?? 0;
            return editing === c.id ? (
              <li key={c.id} className="p-3">
                <RecordForm title={bn ? "ধরন সম্পাদনা" : "Edit category"} fields={fields} record={c} path={`${path}/${c.id}`} method="PATCH" onDone={() => setEditing(null)} />
              </li>
            ) : (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 bg-paper px-4 py-3 sm:px-5">
                <div>
                  <p className="font-bold text-ink">{bn ? c.nameBn : c.name}</p>
                  <p className="text-sm text-ink-mute">
                    {bn ? `${toBnDigits(n)}টি প্রকাশিত` : `${n} published`} · {c.slug}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-quiet" onClick={() => setEditing(c.id)}>
                    <Pencil className="h-4 w-4" aria-hidden />
                    {bn ? "সম্পাদনা" : "Edit"}
                  </button>
                  <DeleteButton path={`${path}/${c.id}`} label={bn ? "ধরন" : "Category"} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ----------------------------- Reports ----------------------------- */

const REPORT_STATUS: Record<string, { bn: string; en: string }> = {
  PENDING: { bn: "দেখা বাকি", en: "Open" },
  RESOLVED: { bn: "ঠিক করা হয়েছে", en: "Fixed" },
  DISMISSED: { bn: "বাদ", en: "Dismissed" },
};

function ReportsView() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const { data = [], isLoading } = useAdminRecordsQuery(`${BASE}/reports`);
  const [save] = useAdminRecordSaveMutation();
  const setStatus = async (id: number, status: string) => {
    try {
      await save({ path: `${BASE}/reports/${id}`, method: "PATCH", body: { status } }).unwrap();
    } catch (e) {
      toast.error(errMsg(e, bn ? "হয়নি" : "Failed"));
    }
  };

  if (isLoading) return <LoadingRows rows={4} />;
  if (data.length === 0) return <EmptyState message={bn ? "কোনো রিপোর্ট নেই।" : "No reports."} />;
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-soft">
        {bn
          ? "সেবার পাতায় \"ভুল তথ্য জানান\" থেকে আসা রিপোর্ট। তালিকা ঠিক করে \"ঠিক করা হয়েছে\" দিন।"
          : "Reports sent from \"Report an error\" on the services page. Fix the listing, then mark it fixed."}
      </p>
      <ul className="ruled overflow-hidden rounded-md border border-line">
        {data.map((r) => (
          <li key={r.id} className={cn("space-y-2 bg-paper px-4 py-3 sm:px-5", r.status !== "PENDING" && "opacity-70")}>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-ink">
                {r.entityType === "MERCHANT" ? (bn ? "দোকান" : "Shop") : bn ? "কারিগর" : "Tradesperson"} #{r.entityId}
              </span>
              <span className="rounded bg-paper-wash px-2 py-0.5 text-xs font-semibold text-ink-soft">{REPORT_STATUS[r.status]?.[bn ? "bn" : "en"] ?? r.status}</span>
              <time className="ml-auto text-ink-mute" dateTime={r.createdAt}>
                {new Date(r.createdAt).toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short" })}
              </time>
            </div>
            <p className="text-ink">{r.issueDescription}</p>
            {(r.reporterName || r.reporterPhone) && (
              <p className="tabular text-sm text-ink-mute">
                {[r.reporterName, r.reporterPhone].filter(Boolean).join(" · ")}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {r.status !== "RESOLVED" && (
                <button type="button" className="btn-quiet" onClick={() => setStatus(r.id, "RESOLVED")}>
                  {bn ? "ঠিক করা হয়েছে" : "Mark fixed"}
                </button>
              )}
              {r.status === "PENDING" && (
                <button type="button" className="btn-quiet" onClick={() => setStatus(r.id, "DISMISSED")}>
                  {bn ? "বাদ দিন" : "Dismiss"}
                </button>
              )}
              <DeleteButton path={`${BASE}/reports/${r.id}`} label={bn ? "রিপোর্ট" : "Report"} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
