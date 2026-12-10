"use client";

import React, { useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleContext";
import SponsoredSlot from "@/components/sponsored/SponsoredSlot";
import {
  useGetServiceCategoriesQuery,
  useGetProvidersQuery,
  useGetMerchantCategoriesQuery,
  useGetMerchantsQuery,
  useGetCommunityNoticesQuery,
  LocalServiceProvider,
  LocalMerchant,
  CommunityNotice,
} from "@/redux/features/services/servicesApi";
import ProviderRegistrationModal from "./ProviderRegistrationModal";
import ReportInaccuracyModal from "./ReportInaccuracyModal";
import {
  Building2,
  Clock3,
  Flag,
  ExternalLink,
  Landmark,
  MapPin,
  Megaphone,
  MessageCircle,
  Pin,
  Plus,
  Siren,
  Star,
  Store,
  Wrench,
} from "lucide-react";
import {
  Callout,
  CallButton,
  EmptyState,
  LoadingRows,
  PageBoard,
  SearchField,
  TabStrip,
  VerifyTag,
  useUrlTab,
} from "@/components/sign";
import { cn } from "@/lib/utils";

const TABS = ["providers", "merchants", "notices"] as const;
type ActiveTab = (typeof TABS)[number];

export default function ServicesHub({ initialTab = "providers" }: { initialTab?: string }) {
  const { locale, t, toBnDigits } = useLocale();
  const isBn = locale === "bn";

  const [activeTab, setActiveTabRaw] = useUrlTab<ActiveTab>(initialTab as ActiveTab, TABS);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedArea, setSelectedArea] = useState<string>("all");
  const [emergencyOnly, setEmergencyOnly] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState({ isOpen: false, type: "SERVICE", id: 0, name: "" });

  const setActiveTab = (tab: ActiveTab) => {
    setActiveTabRaw(tab);
    setSelectedCategory("all");
    setSelectedArea("all");
    setSearchTerm("");
  };

  const { data: serviceCategories = [] } = useGetServiceCategoriesQuery();
  const { data: providers = [], isLoading: isProvidersLoading } = useGetProvidersQuery({
    categorySlug: selectedCategory !== "all" ? selectedCategory : undefined,
    area: selectedArea !== "all" ? selectedArea : undefined,
    emergencyOnly: emergencyOnly ? true : undefined,
    search: searchTerm || undefined,
  });
  const { data: merchantCategories = [] } = useGetMerchantCategoriesQuery();
  const { data: merchants = [], isLoading: isMerchantsLoading } = useGetMerchantsQuery({
    categorySlug: selectedCategory !== "all" ? selectedCategory : undefined,
    area: selectedArea !== "all" ? selectedArea : undefined,
    search: searchTerm || undefined,
  });
  const { data: notices = [], isLoading: isNoticesLoading } = useGetCommunityNoticesQuery({ search: searchTerm || undefined });

  const openReport = (type: string, id: number, name: string) => setReportTarget({ isOpen: true, type, id, name });
  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedArea("all");
    setEmergencyOnly(false);
    setSearchTerm("");
  };

  const providerAreas = [
    ["all", isBn ? "সব এলাকা" : "All areas"],
    ["Sadar", isBn ? "সদর রোড ও চকবাজার" : "Sadar Road & Chawkbazar"],
    ["Rupatali", isBn ? "রূপাতলী ও জিরো পয়েন্ট" : "Rupatali & Zero Point"],
    ["Nathullabad", isBn ? "নথুল্লাবাদ ও সিঅ্যান্ডবি" : "Nathullabad & C&B Road"],
    ["Alekanda", isBn ? "আলেকান্দা ও সাগরদী" : "Alekanda & Sagardi"],
    ["Brown", isBn ? "ব্রাউন কম্পাউন্ড" : "Brown Compound"],
    ["Medical", isBn ? "মেডিকেল ও বান্দ রোড" : "Medical & Band Road"],
  ];
  const merchantAreas = [
    ["all", isBn ? "সব এলাকা" : "All areas"],
    ["Sadar", isBn ? "চকবাজার ও সদর রোড" : "Chawkbazar & Sadar Road"],
    ["Port Road", isBn ? "পোর্ট রোড" : "Port Road"],
    ["Zilla School", isBn ? "জিলা স্কুল মোড়" : "Zilla School Mor"],
    ["C&B", isBn ? "সিঅ্যান্ডবি ও চৌমাথা" : "C&B Road & Chowmatha"],
    ["Natun Bazar", isBn ? "নতুন বাজার" : "Natun Bazar"],
  ];

  const tabs = [
    { id: "providers" as const, label: isBn ? "মিস্ত্রি ও কারিগর" : "Tradespeople", icon: Wrench, count: activeTab === "providers" ? providers.length : undefined },
    { id: "merchants" as const, label: isBn ? "দোকান ও মোকাম" : "Shops & markets", icon: Store, count: activeTab === "merchants" ? merchants.length : undefined },
    { id: "notices" as const, label: isBn ? "নোটিশবোর্ড" : "Noticeboard", icon: Megaphone, count: notices.length },
  ];

  const AreaSelect = ({ options }: { options: string[][] }) => (
    <label className="block sm:w-60">
      <span className="sr-only">{isBn ? "এলাকা" : "Area"}</span>
      <select value={selectedArea} onChange={(e) => setSelectedArea(e.target.value)} className="field appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%235C636D' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="space-y-6">
      <PageBoard
        icon={Landmark}
        title={t.services.title}
        subtitle={t.services.subtitle}
        actions={
          <button onClick={() => setIsRegisterModalOpen(true)} className="btn bg-marigold text-ink hover:bg-marigold-100">
            <Plus className="h-4 w-4" aria-hidden />
            {t.services.applyAsProvider}
          </button>
        }
      />

      <TabStrip label={t.services.title} tabs={tabs} active={activeTab} onChange={setActiveTab} />

      {/* -------------------- PROVIDERS -------------------- */}
      {activeTab === "providers" && (
        <section className="space-y-4" aria-labelledby="tab-providers">
          <div className="flex flex-col gap-2 sm:flex-row">
            <SearchField value={searchTerm} onChange={setSearchTerm} placeholder={t.services.searchPlaceholder} className="flex-1" />
            <AreaSelect options={providerAreas} />
            <button
              type="button"
              aria-pressed={emergencyOnly}
              onClick={() => setEmergencyOnly(!emergencyOnly)}
              className={cn("btn border", emergencyOnly ? "border-lal bg-lal text-white" : "border-line-strong text-ink hover:border-lal hover:text-lal")}
            >
              <Siren className="h-4 w-4" aria-hidden />
              {isBn ? "২৪/৭ জরুরি" : "24/7 only"}
            </button>
          </div>

          <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t.services.categories}>
            <button type="button" className="chip" aria-pressed={selectedCategory === "all"} onClick={() => setSelectedCategory("all")}>
              {t.services.allCategories}
            </button>
            {serviceCategories.map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={selectedCategory === c.slug} onClick={() => setSelectedCategory(c.slug)}>
                {isBn ? c.nameBn : c.name}
                {c.providerCount !== undefined && <span className="tabular opacity-60">{toBnDigits(c.providerCount)}</span>}
              </button>
            ))}
          </div>

          <SponsoredSlot placement="SERVICES" scope={selectedCategory !== "all" ? selectedCategory : undefined} pitch />

          {isProvidersLoading ? (
            <LoadingRows rows={5} />
          ) : providers.length === 0 ? (
            <EmptyState action={<button className="btn-quiet" onClick={resetFilters}>{t.common.reset}</button>} />
          ) : (
            <ul className="ruled overflow-hidden rounded-md border border-line">
              {providers.map((p) => (
                <ProviderRow key={p.id} provider={p} onReport={() => openReport("SERVICE", p.id, isBn ? p.nameBn : p.name)} />
              ))}
            </ul>
          )}
        </section>
      )}

      {/* -------------------- MERCHANTS -------------------- */}
      {activeTab === "merchants" && (
        <section className="space-y-4" aria-labelledby="tab-merchants">
          <div className="flex flex-col gap-2 sm:flex-row">
            <SearchField value={searchTerm} onChange={setSearchTerm} placeholder={t.services.searchMerchantPlaceholder} className="flex-1" />
            <AreaSelect options={merchantAreas} />
          </div>
          <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t.services.categories}>
            <button type="button" className="chip" aria-pressed={selectedCategory === "all"} onClick={() => setSelectedCategory("all")}>
              {t.services.allCategories}
            </button>
            {merchantCategories.map((c) => (
              <button key={c.id} type="button" className="chip" aria-pressed={selectedCategory === c.slug} onClick={() => setSelectedCategory(c.slug)}>
                {isBn ? c.nameBn : c.name}
              </button>
            ))}
          </div>

          <SponsoredSlot placement="MERCHANTS" scope={selectedCategory !== "all" ? selectedCategory : undefined} pitch />

          {isMerchantsLoading ? (
            <LoadingRows rows={5} />
          ) : merchants.length === 0 ? (
            <EmptyState action={<button className="btn-quiet" onClick={resetFilters}>{t.common.reset}</button>} />
          ) : (
            <ul className="ruled overflow-hidden rounded-md border border-line">
              {merchants.map((m) => (
                <MerchantRow key={m.id} merchant={m} onReport={() => openReport("MERCHANT", m.id, isBn ? m.nameBn : m.name)} />
              ))}
            </ul>
          )}
        </section>
      )}

      {/* -------------------- NOTICES -------------------- */}
      {activeTab === "notices" && (
        <section className="space-y-4" aria-labelledby="tab-notices">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-mute">
              {isBn
                ? "বিআইডব্লিউটিএ নদী বন্দর, সিটি কর্পোরেশন ও বিদ্যুৎ বিভাগের বিজ্ঞপ্তি।"
                : "Bulletins from BIWTA river port, City Corporation and the power board."}
            </p>
            <SearchField value={searchTerm} onChange={setSearchTerm} placeholder={isBn ? "নোটিশ খুঁজুন" : "Search notices"} className="sm:w-72" />
          </div>

          {isNoticesLoading ? (
            <LoadingRows rows={4} />
          ) : notices.length === 0 ? (
            <EmptyState message={isBn ? "এখন কোনো সক্রিয় নোটিশ নেই।" : "No active notices."} />
          ) : (
            <div className="space-y-3">
              {notices.map((n) => (
                <NoticeItem key={n.id} notice={n} />
              ))}
            </div>
          )}
        </section>
      )}

      <ProviderRegistrationModal isOpen={isRegisterModalOpen} onClose={() => setIsRegisterModalOpen(false)} />
      <ReportInaccuracyModal
        isOpen={reportTarget.isOpen}
        onClose={() => setReportTarget({ ...reportTarget, isOpen: false })}
        entityType={reportTarget.type}
        entityId={reportTarget.id}
        entityName={reportTarget.name}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ReportLink({ onClick }: { onClick: () => void }) {
  const { locale } = useLocale();
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1 text-xs text-ink-mute underline-offset-2 hover:text-ink hover:underline">
      <Flag className="h-3.5 w-3.5" aria-hidden />
      {locale === "bn" ? "ভুল তথ্য জানান" : "Report an error"}
    </button>
  );
}

function ProviderRow({ provider, onReport }: { provider: LocalServiceProvider; onReport: () => void }) {
  const { locale, t, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const clean = provider.phone.replace(/[^0-9]/g, "").replace(/^0+/, "");
  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:gap-5 sm:px-5">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-sm font-semibold text-brand">{bn ? provider.category.nameBn : provider.category.name}</p>
        <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold leading-snug text-ink">
          {bn ? provider.nameBn : provider.name}
          {provider.isEmergency && (
            <span className="inline-flex items-center gap-1 rounded-sm bg-lal-50 px-1.5 text-xs font-bold text-lal-700">
              <Siren className="h-3.5 w-3.5" aria-hidden /> ২৪/৭
            </span>
          )}
        </h3>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm text-ink-mute">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden />
            {bn ? provider.areaBn : provider.area}
          </span>
          <span className="inline-flex items-center gap-1 text-ink-soft">
            <Star className="h-3.5 w-3.5 fill-marigold text-marigold" aria-hidden />
            <span className="tabular font-semibold">{toBnDigits(provider.rating.toFixed(1))}</span>
            <span className="text-ink-mute">({toBnDigits(provider.reviewCount)})</span>
          </span>
          {provider.experienceYears ? (
            <span>
              {toBnDigits(provider.experienceYears)} {bn ? "বছরের অভিজ্ঞতা" : "years' experience"}
            </span>
          ) : null}
        </p>
        {(provider.pricingNoteBn || provider.pricingNoteEn) && (
          <p className="text-sm text-ink-soft">
            <span className="font-semibold text-ink">{bn ? "মজুরি: " : "Rates: "}</span>
            {bn ? provider.pricingNoteBn : provider.pricingNoteEn || provider.pricingNoteBn}
          </p>
        )}
        {provider.descriptionBn && (
          <p className="line-clamp-2 text-sm text-ink-mute">{bn ? provider.descriptionBn : provider.descriptionEn || provider.descriptionBn}</p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
          <VerifyTag status={provider.verificationStatus} />
          <ReportLink onClick={onReport} />
        </div>
      </div>
      <div className="flex gap-2 sm:w-40 sm:flex-col">
        <CallButton phone={provider.phone} label={t.services.callDirect} className="flex-1 sm:flex-none" />
        <a
          href={`https://wa.me/880${clean}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-quiet flex-1 sm:flex-none"
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          WhatsApp
        </a>
      </div>
    </li>
  );
}

function MerchantRow({ merchant, onReport }: { merchant: LocalMerchant; onReport: () => void }) {
  const { locale, t } = useLocale();
  const bn = locale === "bn";
  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:gap-5 sm:px-5">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand">
          {bn ? merchant.category.nameBn : merchant.category.name}
          {merchant.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-sm bg-marigold-50 px-1.5 text-xs font-bold text-marigold-900">
              <Star className="h-3 w-3 fill-marigold text-marigold" aria-hidden />
              {bn ? "ঐতিহ্যবাহী" : "Heritage"}
            </span>
          )}
        </p>
        <h3 className="text-lg font-bold leading-snug text-ink">{bn ? merchant.nameBn : merchant.name}</h3>
        {merchant.taglineBn && <p className="text-[0.95rem] text-ink-soft">{bn ? merchant.taglineBn : merchant.taglineEn || merchant.taglineBn}</p>}
        <p className="flex items-start gap-1 text-sm text-ink-mute">
          <MapPin className="mt-1 h-3.5 w-3.5 shrink-0" aria-hidden />
          {bn ? merchant.addressBn : merchant.address}
        </p>
        {merchant.openingHoursBn && (
          <p className="flex items-center gap-1 text-sm text-ink-mute">
            <Clock3 className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {bn ? merchant.openingHoursBn : merchant.openingHoursEn}
          </p>
        )}
        {merchant.specialtiesBn && (
          <p className="text-sm text-ink-soft">
            <span className="font-semibold text-ink">{bn ? "বিশেষ: " : "Known for: "}</span>
            {bn ? merchant.specialtiesBn : merchant.specialtiesEn || merchant.specialtiesBn}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
          <VerifyTag status={merchant.verificationStatus} />
          <ReportLink onClick={onReport} />
        </div>
      </div>
      <div className="sm:w-40">
        {merchant.phone ? (
          <CallButton phone={merchant.phone} label={t.services.callDirect} className="w-full" />
        ) : (
          <p className="flex items-center gap-1.5 text-sm text-ink-mute">
            <Building2 className="h-4 w-4" aria-hidden />
            {bn ? "সরাসরি দোকানে যান" : "Visit in person"}
          </p>
        )}
      </div>
    </li>
  );
}

function NoticeItem({ notice }: { notice: CommunityNotice }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const emergency = notice.severity === "EMERGENCY";
  const warning = notice.severity === "WARNING";
  const label = emergency ? (bn ? "জরুরি সতর্কবার্তা" : "Emergency") : warning ? (bn ? "সতর্কতা সংকেত" : "Warning") : bn ? "গণবিজ্ঞপ্তি" : "Public notice";

  return (
    <article className={cn("rounded-md border p-4 sm:p-5", emergency ? "border-lal-100 bg-lal-50" : warning ? "border-marigold-100 bg-marigold-50" : "border-line bg-paper")}>
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className={cn("inline-flex items-center gap-1.5 font-bold", emergency ? "text-lal-700" : warning ? "text-marigold-900" : "text-brand")}>
          {emergency ? <Siren className="h-4 w-4" aria-hidden /> : <Megaphone className="h-4 w-4" aria-hidden />}
          {label}
        </span>
        {notice.isPinned && (
          <span className="inline-flex items-center gap-1 text-ink-mute">
            <Pin className="h-3.5 w-3.5" aria-hidden />
            {bn ? "পিন করা" : "Pinned"}
          </span>
        )}
        <time dateTime={notice.createdAt} className="ml-auto text-ink-mute">
          {new Date(notice.createdAt).toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}
        </time>
      </div>
      <h3 className="lettering-semi mb-1 text-xl text-ink">{bn ? notice.titleBn : notice.titleEn || notice.titleBn}</h3>
      {(bn ? notice.contentBn : notice.contentEn || notice.contentBn) && (
        <p className="max-w-[70ch] text-[0.95rem] text-ink-soft">{bn ? notice.contentBn : notice.contentEn || notice.contentBn}</p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-sm text-ink-mute">
          <Landmark className="h-4 w-4" aria-hidden />
          {bn ? notice.sourceOrganization : notice.sourceOrganizationEn || notice.sourceOrganization}
        </p>
        {notice.actionUrl && (
          <a
            href={notice.actionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            {bn ? "মূল সংবাদ পড়ুন" : "Read the source"}
            <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        )}
        {notice.actionPhone && (
          <CallButton phone={notice.actionPhone} label={bn ? "হটলাইন" : "Hotline"} showNumber variant={emergency ? "urgent" : "call"} />
        )}
      </div>
    </article>
  );
}
