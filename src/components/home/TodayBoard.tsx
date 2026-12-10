"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import SponsoredSlot from "@/components/sponsored/SponsoredSlot";
import { useGetFareGuideQuery } from "@/redux/features/transit/transitApi";
import { useGetSpecialtiesQuery } from "@/redux/features/healthcare/healthcareApi";
import { useGetCommunityNoticesQuery } from "@/redux/features/services/servicesApi";
import {
  ArrowRight,
  Bike,
  Megaphone,
  Ship,
  Stethoscope,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { LoadingRows, EmptyState, SectionHead } from "@/components/sign";
import { banglaDate, gregorianDate } from "@/lib/time";
import TopNews from "./TopNews";
import { CounterQuickList } from "@/components/transit/OperatorDirectory";
import PlacesToVisit from "./PlacesToVisit";

function useNowMinutes() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function TodayBoard() {
  const { locale, toBnDigits, formatCurrency } = useLocale();
  const bn = locale === "bn";
  const now = useNowMinutes();

  const { data: notices = [], isLoading: noticesLoading } = useGetCommunityNoticesQuery({});
  const { data: fares = [] } = useGetFareGuideQuery();
  const { data: specialties = [] } = useGetSpecialtiesQuery();

  const pinned = notices.find((n: any) => n.isPinned) ?? notices[0];

  const doors: { href: string; icon: LucideIcon; title: string; sub: string }[] = [
    { href: "/transit", icon: Ship, title: bn ? "যাতায়াত" : "Transit", sub: bn ? "লঞ্চ, বাস, ইজি‑বাইক" : "Launch, bus, easy-bike" },
    { href: "/healthcare", icon: Stethoscope, title: bn ? "ডাক্তার" : "Doctors", sub: bn ? "চেম্বার, সিরিয়াল, রক্ত" : "Chambers, serials, blood" },
    { href: "/services", icon: Wrench, title: bn ? "সেবা" : "Services", sub: bn ? "মিস্ত্রি ও দোকান" : "Trades & shops" },
    { href: "/services?tab=notices", icon: Megaphone, title: bn ? "নোটিশ" : "Notices", sub: bn ? "সরকারি বিজ্ঞপ্তি" : "Official bulletins" },
  ];

  return (
    <div className="container space-y-6 pt-4 sm:space-y-8 sm:pt-8">
      {/* ---------- The signboard ---------- */}
      <section aria-labelledby="today-title" className="board px-5 py-4 sm:px-8 sm:py-7">
        <div>
          <div>
            <h1 id="today-title" className="lettering text-4xl sm:text-6xl">
              {bn ? "আজ বরিশাল" : "Barishal today"}
            </h1>
            <p className="mt-2 text-white/90" suppressHydrationWarning>
              {now ? gregorianDate(now, locale) : " "}
            </p>
            {bn && (
              <p className="lettering-semi text-xl text-marigold" suppressHydrationWarning>
                {now ? banglaDate(now) + " বঙ্গাব্দ" : " "}
              </p>
            )}
          </div>
        </div>

        {pinned && (
          <Link
            href="/services?tab=notices"
            className="group mt-5 flex items-center gap-2.5 border-t border-white/25 pt-4 text-white"
          >
            <Megaphone className="h-5 w-5 shrink-0 text-white/80" aria-hidden />
            <span className="line-clamp-2 min-w-0 flex-1 font-semibold group-hover:underline">{bn ? pinned.titleBn : pinned.titleEn || pinned.titleBn}</span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
          </Link>
        )}
      </section>

      {/* ---------- Board body ---------- */}
      <div className="grid grid-cols-1 gap-6 lg:gap-8 lg:grid-cols-[minmax(0,1fr)_360px] [&>*]:min-w-0">
        {/* Doors */}
        <nav aria-label={bn ? "দ্রুত যান" : "Quick links"} className="lg:col-start-2 lg:row-start-1">
          <ul className="grid grid-cols-4 gap-px overflow-hidden rounded-md border border-line bg-line lg:grid-cols-2">
            {doors.map((d) => {
              const Icon = d.icon;
              return (
                <li key={d.href}>
                  <Link
                    href={d.href}
                    className="group flex h-full min-h-[72px] flex-col items-center justify-center gap-1 bg-paper p-2 text-center sm:flex-row sm:justify-start sm:gap-3 sm:p-3.5 sm:text-left transition-colors hover:bg-brand hover:text-white"
                  >
                    <Icon className="h-6 w-6 shrink-0 text-brand transition-colors group-hover:text-white" aria-hidden />
                    <span>
                      <span className="lettering-semi block text-lg">{d.title}</span>
                      <span className="hidden text-xs text-ink-mute group-hover:text-white/80 sm:block">{d.sub}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Today's news */}
        <div className="lg:col-start-1 lg:row-span-3 lg:row-start-1">
          <TopNews />
        </div>

        {/* Notices */}
        <section aria-labelledby="notice-title" className="lg:col-start-2">
          <SectionHead id="notice-title" title={bn ? "নোটিশবোর্ড" : "Noticeboard"} icon={Megaphone} href="/services?tab=notices" linkLabel={bn ? "সব" : "All"} />
          {noticesLoading ? (
            <LoadingRows rows={3} />
          ) : notices.length === 0 ? (
            <EmptyState message={bn ? "এখন কোনো নোটিশ নেই" : "No notices right now"} />
          ) : (
            <ul className="ruled rounded-md border border-line">
              {notices.slice(0, 3).map((n: any) => {
                const urgent = n.severity === "EMERGENCY" || n.severity === "WARNING";
                return (
                  <li key={n.id} className="px-4 py-3">
                    <Link href="/services?tab=notices" className="line-clamp-2 font-semibold text-ink hover:text-brand">
                      {bn ? n.titleBn : n.titleEn || n.titleBn}
                    </Link>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-mute">
                      {urgent && (
                        <span className="inline-flex items-center gap-1 font-semibold text-lal">
                          <span className="h-1.5 w-1.5 rounded-full bg-lal" aria-hidden />
                          {n.severity === "EMERGENCY" ? (bn ? "জরুরি" : "Urgent") : bn ? "সতর্কতা" : "Warning"}
                          <span aria-hidden>·</span>
                        </span>
                      )}
                      <span className="truncate">{bn ? n.sourceOrganization : n.sourceOrganizationEn || n.sourceOrganization}</span>
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Bus & launch counters */}
        <section aria-labelledby="counter-title" className="lg:col-start-2">
          <SectionHead id="counter-title" title={bn ? "লঞ্চ ও বাস কাউন্টার" : "Launch & bus counters"} icon={Ship} />
          <CounterQuickList />
        </section>

        <SponsoredSlot placement="HOME" className="lg:col-start-2" />

      </div>

      {/* ---------- Places to visit ---------- */}
      <PlacesToVisit />

      {/* ---------- Doctors by specialty ---------- */}
      {specialties.length > 0 && (
        <section aria-labelledby="spec-title">
          <SectionHead
            id="spec-title"
            title={bn ? "বিভাগ অনুযায়ী ডাক্তার" : "Doctors by specialty"}
            icon={Stethoscope}
            href="/healthcare"
            linkLabel={bn ? "সব ডাক্তার" : "All doctors"}
          />
          <div className="flex flex-wrap gap-2">
            {specialties.map((sp) => (
              <Link key={sp.id} href={`/healthcare?tab=doctors&specialty=${sp.id}`} className="chip min-h-[44px]">
                {bn ? sp.nameBn : sp.name}
                {sp.doctorCount > 0 && <span className="tabular text-ink-faint">{toBnDigits(sp.doctorCount)}</span>}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Easy-bike fares ---------- */}
      {fares.length > 0 && (
        <section aria-labelledby="fare-title">
          <SectionHead
            id="fare-title"
            title={bn ? "ইজি-বাইক ভাড়া" : "Easy-bike fares"}
            icon={Bike}
            href="/transit?tab=easybike"
            linkLabel={bn ? "সব ভাড়া" : "All fares"}
          />
          <div className="overflow-hidden rounded-md border border-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-paper-wash text-xs text-ink-mute">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">{bn ? "কোথা থেকে → কোথায়" : "From → To"}</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">{bn ? "ভাড়া" : "Fare"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {fares.slice(0, 5).map((f) => (
                  <tr key={f.id}>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-ink">{bn ? f.originBn : f.origin}</span>
                      <ArrowRight className="mx-1.5 inline h-3.5 w-3.5 text-ink-faint" aria-hidden />
                      <span className="text-ink-soft">{bn ? f.destinationBn : f.destination}</span>
                    </td>
                    <td className="tabular whitespace-nowrap px-4 py-3 text-right font-bold text-ink">
                      {formatCurrency(f.indicativeFareMin)}–{formatCurrency(f.indicativeFareMax).replace("৳", "")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

