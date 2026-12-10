"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCheck,
  ExternalLink,
  Eye,
  Pause,
  Pencil,
  PhoneCall,
  Play,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n";
import { telHref } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Callout, EmptyState, LoadingRows } from "@/components/sign";
import { useGetSpecialtiesQuery } from "@/redux/features/healthcare/healthcareApi";
import { useGetMerchantCategoriesQuery, useGetServiceCategoriesQuery } from "@/redux/features/services/servicesApi";
import {
  AD_PLACEMENTS,
  type AdInquiry,
  type AdminCampaign,
  type AdPlacement,
  type AdSettings,
  type AdStatus,
  type CampaignInput,
  PLACEMENT_LABELS,
  useCreateCampaignMutation,
  useDeleteCampaignMutation,
  useGetAdInfoQuery,
  useGetAdInquiriesQuery,
  useGetCampaignsQuery,
  useUpdateAdInquiryMutation,
  useUpdateAdSettingsMutation,
  useUpdateCampaignMutation,
} from "@/redux/features/sponsored/sponsoredApi";

type View = "campaigns" | "inquiries" | "settings";

/** Dates are picked and shown in Bangladesh time. */
const TZ = "Asia/Dhaka";
const toDateInput = (iso: string | Date) => new Date(iso).toLocaleDateString("en-CA", { timeZone: TZ });
const startOfDay = (d: string) => `${d}T00:00:00+06:00`;
const endOfDay = (d: string) => `${d}T23:59:59+06:00`;
const addDays = (n: number) => toDateInput(new Date(Date.now() + n * 86_400_000));

const errMsg = (e: any, fallback: string) => {
  const m = e?.data?.message;
  return Array.isArray(m) ? m[0] : m || fallback;
};

/* ------------------------------------------------------------------ */

export default function SponsoredPanel() {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const [view, setView] = useState<View>("campaigns");
  const [draft, setDraft] = useState<Partial<FormState> | null>(null);
  const inquiries = useGetAdInquiriesQuery(undefined, { pollingInterval: 10 * 60_000 });
  const newCount = inquiries.data?.filter((i) => i.status === "NEW").length ?? 0;

  const startFromInquiry = (i: AdInquiry) => {
    setDraft({ advertiserName: i.businessName, advertiserPhone: i.phone, placement: i.placement ?? "DOCTORS", phone: i.phone, title: i.businessName });
    setView("campaigns");
  };

  return (
    <div className="space-y-5">
      <div className="segmented" role="group" aria-label={bn ? "বিজ্ঞাপন বিভাগ" : "Ad sections"}>
        <button type="button" aria-pressed={view === "campaigns"} onClick={() => setView("campaigns")}>
          {bn ? "ক্যাম্পেইন" : "Campaigns"}
        </button>
        <button type="button" aria-pressed={view === "inquiries"} onClick={() => setView("inquiries")}>
          {bn ? "অনুরোধ" : "Requests"}
          {newCount > 0 && <span className="tabular rounded-sm bg-lal px-1.5 text-xs text-white">{toBnDigits(newCount)}</span>}
        </button>
        <button type="button" aria-pressed={view === "settings"} onClick={() => setView("settings")}>
          {bn ? "দাম ও বিকাশ" : "Prices & bKash"}
        </button>
      </div>

      {view === "campaigns" && <Campaigns draft={draft} clearDraft={() => setDraft(null)} />}
      {view === "inquiries" && <Inquiries data={inquiries.data} isLoading={inquiries.isLoading} onStart={startFromInquiry} />}
      {view === "settings" && <SettingsForm />}
    </div>
  );
}

/* ----------------------------- campaigns ---------------------------- */

function Campaigns({ draft, clearDraft }: { draft: Partial<FormState> | null; clearDraft: () => void }) {
  const { locale, toBnDigits, formatCurrency } = useLocale();
  const bn = locale === "bn";
  const campaigns = useGetCampaignsQuery();
  const [editing, setEditing] = useState<AdminCampaign | "new" | null>(draft ? "new" : null);

  React.useEffect(() => {
    if (draft) setEditing("new");
  }, [draft]);

  const totals = useMemo(() => {
    const rows = campaigns.data ?? [];
    return {
      live: rows.filter((c) => c.live).length,
      earned: rows.reduce((n, c) => n + c.amountPaid, 0),
    };
  }, [campaigns.data]);

  const close = () => {
    setEditing(null);
    clearDraft();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          {bn
            ? `এখন চালু: ${toBnDigits(totals.live)}টি · মোট আয়: ${formatCurrency(totals.earned)}`
            : `Live now: ${totals.live} · Total paid: ${formatCurrency(totals.earned)}`}
        </p>
        {editing === null && (
          <button type="button" className="btn-primary" onClick={() => setEditing("new")}>
            <Plus className="h-4 w-4" aria-hidden />
            {bn ? "নতুন ক্যাম্পেইন" : "New campaign"}
          </button>
        )}
      </div>

      {editing !== null && (
        <CampaignForm
          key={editing === "new" ? `new-${JSON.stringify(draft ?? {})}` : editing.id}
          campaign={editing === "new" ? undefined : editing} initial={editing === "new" ? draft ?? undefined : undefined} onDone={close} />
      )}

      {campaigns.isLoading ? (
        <LoadingRows rows={4} />
      ) : campaigns.isError ? (
        <Callout tone="warn" title={bn ? "তালিকা আনা যায়নি" : "Could not load campaigns"}>
          {bn ? "ব্যাকএন্ড চালু আছে কি না দেখুন।" : "Check that the backend is running."}
        </Callout>
      ) : !campaigns.data?.length ? (
        <EmptyState
          message={
            bn
              ? "এখনো কোনো ক্যাম্পেইন নেই। বিজ্ঞাপনদাতা বিকাশে পেমেন্ট করলে এখানে যোগ করুন।"
              : "No campaigns yet. Add one here once an advertiser has paid by bKash."
          }
        />
      ) : (
        <ol className="ruled rounded-md border border-line">
          {campaigns.data.map((c) => (
            <CampaignRow key={c.id} c={c} onEdit={() => setEditing(c)} />
          ))}
        </ol>
      )}
    </div>
  );
}

function statusOf(c: AdminCampaign, bn: boolean) {
  if (c.live) return { label: bn ? "চালু" : "Live", cls: "bg-brand text-white" };
  if (c.expired) return { label: bn ? "শেষ" : "Ended", cls: "bg-paper-sunk text-ink-mute" };
  if (c.status === "ACTIVE") return { label: bn ? "নির্ধারিত" : "Scheduled", cls: "bg-brand-50 text-brand-900" };
  if (c.status === "PAUSED") return { label: bn ? "বিরতি" : "Paused", cls: "bg-marigold-50 text-marigold-900" };
  return { label: bn ? "খসড়া" : "Draft", cls: "bg-paper-sunk text-ink-soft" };
}

function CampaignRow({ c, onEdit }: { c: AdminCampaign; onEdit: () => void }) {
  const { locale, toBnDigits, formatCurrency } = useLocale();
  const bn = locale === "bn";
  const [update, { isLoading: updating }] = useUpdateCampaignMutation();
  const [remove, { isLoading: removing }] = useDeleteCampaignMutation();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const st = statusOf(c, bn);
  const fmt = (iso: string) => new Date(iso).toLocaleDateString(bn ? "bn-BD" : "en-GB", { timeZone: TZ, day: "numeric", month: "short" });
  const rate = c.impressions ? Math.round((c.callTaps / c.impressions) * 1000) / 10 : 0;
  const n = (v: number) => (bn ? toBnDigits(v) : String(v));

  const setStatus = (status: AdStatus) =>
    update({ id: c.id, status })
      .unwrap()
      .catch((e) => toast.error(errMsg(e, bn ? "পরিবর্তন হয়নি" : "Could not update")));

  return (
    <li className={cn("grid gap-3 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1fr)_auto]", (updating || removing) && "opacity-60")}>
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-mute">
          <span className={cn("rounded-sm px-1.5 py-px text-xs font-bold", st.cls)}>{st.label}</span>
          <span className="font-semibold text-ink-soft">{bn ? PLACEMENT_LABELS[c.placement].bn : PLACEMENT_LABELS[c.placement].en}</span>
          {c.scope && <span className="rounded-sm bg-paper-sunk px-1.5 py-px text-xs">{c.scope}</span>}
          <span aria-hidden>·</span>
          <span className="tabular">
            {fmt(c.startsAt)} – {fmt(c.endsAt)}
          </span>
        </p>
        <p className="mt-1 font-semibold leading-snug text-ink">{c.title}</p>
        <p className="mt-0.5 text-sm text-ink-soft">
          {c.advertiserName} ·{" "}
          <a href={telHref(c.advertiserPhone)} className="tabular hover:text-brand">
            {toBnDigits(c.advertiserPhone)}
          </a>{" "}
          · <span className="tabular font-semibold">{formatCurrency(c.amountPaid)}</span>
          {c.paymentRef && <span className="text-ink-mute"> · TrxID {c.paymentRef}</span>}
        </p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-4 w-4 text-ink-faint" aria-hidden />
            <span className="tabular font-semibold text-ink">{n(c.impressions)}</span> {bn ? "বার দেখানো" : "views"}
          </span>
          <span className="inline-flex items-center gap-1">
            <PhoneCall className="h-4 w-4 text-ink-faint" aria-hidden />
            <span className="tabular font-semibold text-ink">{n(c.callTaps)}</span> {bn ? "কল" : "calls"}
          </span>
          {c.link && (
            <span className="inline-flex items-center gap-1">
              <ExternalLink className="h-4 w-4 text-ink-faint" aria-hidden />
              <span className="tabular font-semibold text-ink">{n(c.linkClicks)}</span> {bn ? "ক্লিক" : "clicks"}
            </span>
          )}
          {c.impressions > 0 && <span className="tabular text-ink-mute">{bn ? `কল রেট ${toBnDigits(rate)}%` : `call rate ${rate}%`}</span>}
        </p>
      </div>
      <div className="flex flex-wrap items-start gap-2 md:justify-end">
        <button type="button" className="chip" onClick={onEdit}>
          <Pencil className="h-4 w-4" aria-hidden />
          {bn ? "এডিট" : "Edit"}
        </button>
        {!c.expired &&
          (c.status === "ACTIVE" ? (
            <button type="button" className="chip" disabled={updating} onClick={() => setStatus("PAUSED")}>
              <Pause className="h-4 w-4" aria-hidden />
              {bn ? "বিরতি" : "Pause"}
            </button>
          ) : (
            <button type="button" className="chip" disabled={updating} onClick={() => setStatus("ACTIVE")}>
              <Play className="h-4 w-4" aria-hidden />
              {bn ? "চালু করুন" : "Activate"}
            </button>
          ))}
        {confirmDelete ? (
          <>
            <button
              type="button"
              className="chip border-lal text-lal"
              disabled={removing}
              onClick={() =>
                remove(c.id)
                  .unwrap()
                  .catch((e) => toast.error(errMsg(e, bn ? "মোছা যায়নি" : "Could not delete")))
              }
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              {bn ? "নিশ্চিত, মুছুন" : "Yes, delete"}
            </button>
            <button type="button" className="chip" onClick={() => setConfirmDelete(false)}>
              {bn ? "না" : "No"}
            </button>
          </>
        ) : (
          <button type="button" className="chip" onClick={() => setConfirmDelete(true)} aria-label={bn ? "মুছুন" : "Delete"}>
            <Trash2 className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>
    </li>
  );
}

/* ------------------------------ form ------------------------------ */

type FormState = {
  placement: AdPlacement;
  scope: string;
  status: AdStatus;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  phone: string;
  link: string;
  imageUrl: string;
  advertiserName: string;
  advertiserPhone: string;
  amountPaid: string;
  paymentRef: string;
  notes: string;
  start: string;
  end: string;
};

function useScopeOptions(placement: AdPlacement, bn: boolean): { value: string; label: string }[] {
  const specialties = useGetSpecialtiesQuery(undefined, { skip: placement !== "DOCTORS" });
  const services = useGetServiceCategoriesQuery(undefined, { skip: placement !== "SERVICES" });
  const merchants = useGetMerchantCategoriesQuery(undefined, { skip: placement !== "MERCHANTS" });
  switch (placement) {
    case "DOCTORS":
      return (specialties.data ?? []).map((s) => ({ value: s.slug, label: bn ? s.nameBn : s.name }));
    case "SERVICES":
      return (services.data ?? []).map((s) => ({ value: s.slug, label: bn ? s.nameBn : s.name }));
    case "MERCHANTS":
      return (merchants.data ?? []).map((s) => ({ value: s.slug, label: bn ? s.nameBn : s.name }));
    case "DIAGNOSTICS":
      return [
        { value: "pathology", label: bn ? "প্যাথলজি" : "Pathology" },
        { value: "biochemistry", label: bn ? "বায়োকেমিস্ট্রি" : "Biochemistry" },
        { value: "imaging", label: bn ? "এক্স-রে ও ইমেজিং" : "Imaging & X-ray" },
        { value: "cardiology", label: bn ? "ইসিজি ও কার্ডিওলজি" : "Cardiology" },
      ];
    default:
      return [];
  }
}

function CampaignForm({
  campaign,
  initial,
  onDone,
}: {
  campaign?: AdminCampaign;
  initial?: Partial<FormState>;
  onDone: () => void;
}) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const { data: info } = useGetAdInfoQuery();
  const [create, { isLoading: creating }] = useCreateCampaignMutation();
  const [update, { isLoading: updating }] = useUpdateCampaignMutation();
  const saving = creating || updating;

  const [f, setF] = useState<FormState>(() =>
    campaign
      ? {
          placement: campaign.placement,
          scope: campaign.scope ?? "",
          status: campaign.status,
          title: campaign.title,
          titleEn: campaign.titleEn ?? "",
          subtitle: campaign.subtitle ?? "",
          subtitleEn: campaign.subtitleEn ?? "",
          phone: campaign.phone,
          link: campaign.link ?? "",
          imageUrl: campaign.imageUrl ?? "",
          advertiserName: campaign.advertiserName,
          advertiserPhone: campaign.advertiserPhone,
          amountPaid: String(campaign.amountPaid),
          paymentRef: campaign.paymentRef ?? "",
          notes: campaign.notes ?? "",
          start: toDateInput(campaign.startsAt),
          end: toDateInput(campaign.endsAt),
        }
      : {
          placement: "DOCTORS",
          scope: "",
          status: "ACTIVE",
          title: "",
          titleEn: "",
          subtitle: "",
          subtitleEn: "",
          phone: "",
          link: "",
          imageUrl: "",
          advertiserName: "",
          advertiserPhone: "",
          amountPaid: "",
          paymentRef: "",
          notes: "",
          start: addDays(0),
          end: addDays(30),
          ...initial,
        },
  );
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }));
  const scopes = useScopeOptions(f.placement, bn);
  const suggestedPrice = info?.prices[f.placement];

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const body: Partial<CampaignInput> = {
      placement: f.placement,
      scope: f.scope || null,
      status: f.status,
      title: f.title.trim(),
      titleEn: f.titleEn,
      subtitle: f.subtitle,
      subtitleEn: f.subtitleEn,
      phone: f.phone.trim(),
      link: f.link,
      imageUrl: f.imageUrl,
      advertiserName: f.advertiserName.trim(),
      advertiserPhone: f.advertiserPhone.trim(),
      amountPaid: Number(f.amountPaid || 0),
      paymentRef: f.paymentRef,
      notes: f.notes,
      startsAt: startOfDay(f.start),
      endsAt: endOfDay(f.end),
    };
    try {
      if (campaign) await update({ id: campaign.id, ...body }).unwrap();
      else await create(body).unwrap();
      toast.success(bn ? "সংরক্ষিত" : "Saved");
      onDone();
    } catch (err) {
      toast.error(errMsg(err, bn ? "সংরক্ষণ হয়নি" : "Could not save"));
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-md border border-line-strong p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="lettering-semi text-xl text-ink">{campaign ? (bn ? "ক্যাম্পেইন এডিট" : "Edit campaign") : bn ? "নতুন ক্যাম্পেইন" : "New campaign"}</p>
        <button type="button" className="btn-quiet" onClick={onDone} aria-label={bn ? "বন্ধ করুন" : "Close"}>
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <FieldGroup title={bn ? "কোথায় দেখাবে" : "Where it shows"}>
        <Field label={bn ? "জায়গা *" : "Placement *"}>
          <select className="field" value={f.placement} onChange={(e) => setF((s) => ({ ...s, placement: e.target.value as AdPlacement, scope: "" }))}>
            {AD_PLACEMENTS.map((p) => (
              <option key={p} value={p}>
                {bn ? PLACEMENT_LABELS[p].bn : PLACEMENT_LABELS[p].en}
              </option>
            ))}
          </select>
        </Field>
        {scopes.length > 0 && (
          <Field label={bn ? "নির্দিষ্ট তালিকা" : "Specific list"} hint={bn ? "খালি রাখলে এই জায়গার সব তালিকায়" : "Leave empty for every list in this placement"}>
            <select className="field" value={f.scope} onChange={(e) => set("scope", e.target.value)}>
              <option value="">{bn ? "সব তালিকা" : "All lists"}</option>
              {scopes.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label={bn ? "শুরু *" : "Starts *"}>
          <input className="field" type="date" required value={f.start} onChange={(e) => set("start", e.target.value)} />
        </Field>
        <Field label={bn ? "শেষ *" : "Ends *"}>
          <input className="field" type="date" required min={f.start} value={f.end} onChange={(e) => set("end", e.target.value)} />
        </Field>
        <Field label={bn ? "অবস্থা" : "Status"} hint={bn ? "চালু = তারিখের মধ্যে দেখাবে" : "Active = shows between the dates"}>
          <select className="field" value={f.status} onChange={(e) => set("status", e.target.value as AdStatus)}>
            <option value="ACTIVE">{bn ? "চালু" : "Active"}</option>
            <option value="PAUSED">{bn ? "বিরতি" : "Paused"}</option>
            <option value="DRAFT">{bn ? "খসড়া (পেমেন্ট বাকি)" : "Draft (awaiting payment)"}</option>
          </select>
        </Field>
      </FieldGroup>

      <FieldGroup title={bn ? "পাঠক যা দেখবে" : "What readers see"}>
        <Field label={bn ? "শিরোনাম (বাংলা) *" : "Title (Bangla) *"}>
          <input className="field" required minLength={2} maxLength={120} value={f.title} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <Field label={bn ? "শিরোনাম (ইংরেজি)" : "Title (English)"}>
          <input className="field" maxLength={120} value={f.titleEn} onChange={(e) => set("titleEn", e.target.value)} />
        </Field>
        <Field label={bn ? "এক লাইনের বিবরণ (বাংলা)" : "One-line detail (Bangla)"}>
          <input className="field" maxLength={200} value={f.subtitle} onChange={(e) => set("subtitle", e.target.value)} />
        </Field>
        <Field label={bn ? "এক লাইনের বিবরণ (ইংরেজি)" : "One-line detail (English)"}>
          <input className="field" maxLength={200} value={f.subtitleEn} onChange={(e) => set("subtitleEn", e.target.value)} />
        </Field>
        <Field label={bn ? "কল করার নম্বর *" : "Number to call *"}>
          <input className="field tabular" type="tel" required value={f.phone} onChange={(e) => set("phone", e.target.value)} placeholder="01XXX-XXXXXX" />
        </Field>
        <Field label={bn ? "লিংক" : "Link"} hint={bn ? "/ দিয়ে সাইটের পাতা, বা https://" : "A site page starting with /, or https://"}>
          <input className="field" value={f.link} onChange={(e) => set("link", e.target.value)} placeholder="/healthcare?tab=doctors" />
        </Field>
        <Field label={bn ? "ছবি/লোগো URL" : "Image/logo URL"} hint="https://">
          <input className="field" type="url" value={f.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} />
        </Field>
      </FieldGroup>

      <FieldGroup title={bn ? "বিজ্ঞাপনদাতা ও পেমেন্ট (শুধু অ্যাডমিন দেখবে)" : "Advertiser & payment (admins only)"}>
        <Field label={bn ? "বিজ্ঞাপনদাতা *" : "Advertiser *"}>
          <input className="field" required minLength={2} maxLength={120} value={f.advertiserName} onChange={(e) => set("advertiserName", e.target.value)} />
        </Field>
        <Field label={bn ? "বিজ্ঞাপনদাতার নম্বর *" : "Advertiser phone *"}>
          <input className="field tabular" type="tel" required value={f.advertiserPhone} onChange={(e) => set("advertiserPhone", e.target.value)} />
        </Field>
        <Field
          label={bn ? "পরিশোধ (৳)" : "Amount paid (৳)"}
          hint={suggestedPrice !== undefined ? (bn ? `তালিকা মূল্য ৳${suggestedPrice}/মাস` : `List price ৳${suggestedPrice}/month`) : undefined}
        >
          <input className="field tabular" type="number" min={0} step={1} value={f.amountPaid} onChange={(e) => set("amountPaid", e.target.value)} />
        </Field>
        <Field label={bn ? "বিকাশ TrxID" : "bKash TrxID"}>
          <input className="field tabular" maxLength={80} value={f.paymentRef} onChange={(e) => set("paymentRef", e.target.value)} />
        </Field>
        <Field label={bn ? "নোট" : "Notes"} wide>
          <textarea className="field" rows={2} maxLength={1000} value={f.notes} onChange={(e) => set("notes", e.target.value)} />
        </Field>
      </FieldGroup>

      {f.status === "ACTIVE" && !f.paymentRef.trim() && (
        <Callout tone="warn">
          {bn ? "TrxID ছাড়া চালু করছেন। পেমেন্ট নিশ্চিত হয়েছে তো?" : "Activating without a TrxID. Has the payment been confirmed?"}
        </Callout>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn-primary" disabled={saving}>
          <Save className="h-4 w-4" aria-hidden />
          {saving ? (bn ? "সংরক্ষণ হচ্ছে…" : "Saving…") : bn ? "সংরক্ষণ" : "Save"}
        </button>
        <button type="button" className="btn-quiet" onClick={onDone}>
          {bn ? "বাতিল" : "Cancel"}
        </button>
      </div>
    </form>
  );
}

function FieldGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-ink-mute">{title}</legend>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={cn("block", wide && "sm:col-span-2")}>
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-mute">{hint}</span>}
    </label>
  );
}

/* ----------------------------- inquiries ---------------------------- */

function Inquiries({
  data,
  isLoading,
  onStart,
}: {
  data?: AdInquiry[];
  isLoading: boolean;
  onStart: (i: AdInquiry) => void;
}) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const [update] = useUpdateAdInquiryMutation();
  const setStatus = (id: number, status: AdInquiry["status"]) =>
    update({ id, status })
      .unwrap()
      .catch((e) => toast.error(errMsg(e, bn ? "পরিবর্তন হয়নি" : "Could not update")));
  const when = (iso: string) =>
    new Date(iso).toLocaleString(bn ? "bn-BD" : "en-GB", { timeZone: TZ, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

  if (isLoading) return <LoadingRows rows={3} />;
  if (!data?.length)
    return (
      <EmptyState
        message={bn ? "এখনো কোনো অনুরোধ আসেনি। /advertise পাতার ফর্ম থেকে এখানে আসবে।" : "No requests yet. Submissions from the /advertise page land here."}
        action={
          <Link href="/advertise" className="btn-quiet">
            {bn ? "বিজ্ঞাপন পাতা দেখুন" : "View the advertise page"}
          </Link>
        }
      />
    );

  return (
    <ol className="ruled rounded-md border border-line">
      {data.map((i) => (
        <li key={i.id} className={cn("grid gap-3 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1fr)_auto]", i.status === "CLOSED" && "opacity-55")}>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-mute">
              {i.status === "NEW" && <span className="rounded-sm bg-lal px-1.5 py-px text-xs font-bold text-white">{bn ? "নতুন" : "New"}</span>}
              {i.status === "CONTACTED" && (
                <span className="rounded-sm bg-brand-50 px-1.5 py-px text-xs font-bold text-brand-900">{bn ? "কথা হয়েছে" : "Contacted"}</span>
              )}
              <span>{when(i.createdAt)}</span>
              {i.placement && (
                <>
                  <span aria-hidden>·</span>
                  <span className="font-semibold text-ink-soft">{bn ? PLACEMENT_LABELS[i.placement].bn : PLACEMENT_LABELS[i.placement].en}</span>
                </>
              )}
            </p>
            <p className="mt-1 font-semibold text-ink">{i.businessName}</p>
            <p className="text-sm text-ink-soft">
              {i.name} ·{" "}
              <a href={telHref(i.phone)} className="tabular font-semibold text-brand hover:underline">
                {toBnDigits(i.phone)}
              </a>
            </p>
            {i.message && <p className="mt-1.5 max-w-[65ch] whitespace-pre-line text-sm text-ink-soft">{i.message}</p>}
          </div>
          <div className="flex flex-wrap items-start gap-2 md:justify-end">
            <a href={telHref(i.phone)} className="chip">
              <PhoneCall className="h-4 w-4" aria-hidden />
              {bn ? "কল" : "Call"}
            </a>
            {i.status === "NEW" && (
              <button type="button" className="chip" onClick={() => setStatus(i.id, "CONTACTED")}>
                <CheckCheck className="h-4 w-4" aria-hidden />
                {bn ? "কথা হয়েছে" : "Mark contacted"}
              </button>
            )}
            {i.status !== "CLOSED" && (
              <button type="button" className="chip" onClick={() => onStart(i)}>
                <Plus className="h-4 w-4" aria-hidden />
                {bn ? "ক্যাম্পেইন বানান" : "Create campaign"}
              </button>
            )}
            <button type="button" className="chip" onClick={() => setStatus(i.id, i.status === "CLOSED" ? "NEW" : "CLOSED")}>
              {i.status === "CLOSED" ? (bn ? "আবার খুলুন" : "Reopen") : bn ? "বন্ধ" : "Close"}
            </button>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ----------------------------- settings ----------------------------- */

function SettingsForm() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const { data, isLoading } = useGetAdInfoQuery();
  const [save, { isLoading: saving }] = useUpdateAdSettingsMutation();
  const [f, setF] = useState<AdSettings | null>(null);

  React.useEffect(() => {
    if (data && !f) setF(data);
  }, [data, f]);

  if (isLoading || !f) return <LoadingRows rows={3} />;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const next = await save(f).unwrap();
      setF(next);
      toast.success(bn ? "সংরক্ষিত। বিজ্ঞাপন পাতায় এখনই দেখাবে।" : "Saved. The advertise page shows it now.");
    } catch (err) {
      toast.error(errMsg(err, bn ? "সংরক্ষণ হয়নি" : "Could not save"));
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-md border border-line p-4 sm:p-5">
      <FieldGroup title={bn ? "পেমেন্ট ও যোগাযোগ (বিজ্ঞাপন পাতায় দেখাবে)" : "Payment & contact (shown on the advertise page)"}>
        <Field label={bn ? "বিকাশ নম্বর" : "bKash number"} hint={bn ? "খালি থাকলে কলে জানানো হবে বলা থাকবে" : "If empty, the page says it's shared on the call"}>
          <input className="field tabular" type="tel" maxLength={20} value={f.bkashNumber} onChange={(e) => setF({ ...f, bkashNumber: e.target.value })} />
        </Field>
        <Field label={bn ? "হোয়াটসঅ্যাপ / ফোন" : "WhatsApp / phone"}>
          <input className="field tabular" type="tel" maxLength={20} value={f.whatsappNumber} onChange={(e) => setF({ ...f, whatsappNumber: e.target.value })} />
        </Field>
      </FieldGroup>
      <FieldGroup title={bn ? "মাসিক মূল্য (৳)" : "Monthly prices (৳)"}>
        {AD_PLACEMENTS.map((p) => (
          <Field key={p} label={bn ? PLACEMENT_LABELS[p].bn : PLACEMENT_LABELS[p].en}>
            <input
              className="field tabular"
              type="number"
              min={0}
              step={50}
              required
              value={f.prices[p]}
              onChange={(e) => setF({ ...f, prices: { ...f.prices, [p]: Number(e.target.value) } })}
            />
          </Field>
        ))}
      </FieldGroup>
      <FieldGroup title={bn ? "চাকরির হাইলাইট (৳, প্রতি পোস্ট)" : "Job highlight (৳ per post)"}>
        <Field label={bn ? "শেষ তারিখ পর্যন্ত তালিকার ওপরে" : "Top of /jobs until the deadline"}>
          <input
            className="field tabular"
            type="number"
            min={0}
            step={50}
            required
            value={f.jobHighlightPrice}
            onChange={(e) => setF({ ...f, jobHighlightPrice: Number(e.target.value) })}
          />
        </Field>
      </FieldGroup>
      <button type="submit" className="btn-primary" disabled={saving}>
        <Save className="h-4 w-4" aria-hidden />
        {saving ? (bn ? "সংরক্ষণ হচ্ছে…" : "Saving…") : bn ? "সংরক্ষণ" : "Save"}
      </button>
    </form>
  );
}
