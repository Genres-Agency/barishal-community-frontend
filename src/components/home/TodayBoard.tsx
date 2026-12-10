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
  BookOpen,
  MapPin,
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
import HomeJobs from "./HomeJobs";
import HomeDoctors from "./HomeDoctors";
import HomeFares from "./HomeFares";
import Image from "next/image";
import { heroFocus, type Place } from "@/lib/places";

function useNowMinutes() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function TodayBoard({ heroPlace }: { heroPlace: Place }) {
  const { locale } = useLocale();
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
      {/* Photo of the day: one Barishal place per day under a flat ink wash (no gradient).
          The green board colour shows through while the photo loads on a slow connection. */}
      <section aria-labelledby="today-title" className="board isolate overflow-hidden">
        <Image
          src={heroPlace.image.src}
          alt=""
          fill
          priority
          quality={60}
          sizes="(min-width: 1248px) 1200px, 100vw"
          className="-z-20 object-cover"
          style={{ objectPosition: heroFocus(heroPlace.id) }}
        />
        <div className="absolute inset-0 -z-10 bg-ink/[0.68]" aria-hidden />

        <div className="flex min-h-[264px] flex-col px-5 py-5 sm:min-h-[360px] sm:px-8 sm:py-8">
          <div className="flex-1">
            <h1 id="today-title" className="lettering text-[2.75rem] sm:text-7xl">
              {bn ? "আজ বরিশাল" : "Barishal today"}
            </h1>
            <p className="mt-2 text-white/90 sm:text-lg" suppressHydrationWarning>
              {now ? gregorianDate(now, locale) : " "}
            </p>
            {bn && (
              <p className="lettering-semi text-xl text-marigold sm:text-2xl" suppressHydrationWarning>
                {now ? banglaDate(now) + " বঙ্গাব্দ" : " "}
              </p>
            )}
          </div>

          {pinned && (
            <Link
              href="/services?tab=notices"
              className="group mt-6 flex items-center gap-2.5 border-t border-white/25 pt-4 text-white"
            >
              <Megaphone className="h-5 w-5 shrink-0 text-white/80" aria-hidden />
              <span className="line-clamp-2 min-w-0 flex-1 font-semibold group-hover:underline">{bn ? pinned.titleBn : pinned.titleEn || pinned.titleBn}</span>
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
            </Link>
          )}

          {/* Credit is required by the photos' CC BY / BY-SA licences. */}
          <p className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-white/75">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <a href="#places-title" className="font-semibold text-white/90 underline-offset-2 hover:underline">
              {bn ? `আজকের ছবি: ${heroPlace.nameBn}` : `Today's photo: ${heroPlace.nameEn}`}
            </a>
            <span aria-hidden>·</span>
            <a href={heroPlace.image.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
              {heroPlace.image.author}, {heroPlace.image.license}
            </a>
          </p>
        </div>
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

      {/* ---------- Jobs: full width, the first section after the daily grid ---------- */}
      <HomeJobs />

      {/* ---------- Places to visit ---------- */}
      <PlacesToVisit />

      {/* ---------- About Barishal: one paragraph that leads to the history page ---------- */}
      <section aria-labelledby="about-title" className="grid gap-3 border-y border-line py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-8">
        <div>
          <h2 id="about-title" className="lettering-semi flex items-center gap-2 text-xl text-ink sm:text-2xl">
            <BookOpen className="h-5 w-5 shrink-0 text-brand" aria-hidden />
            {bn ? "বরিশাল পরিচিতি" : "About Barishal"}
          </h2>
          <p className="mt-1 max-w-[68ch] text-ink-soft">
            {bn
              ? "চন্দ্রদ্বীপ রাজ্য, বাকলা, বাকেরগঞ্জ জেলা থেকে আজকের বিভাগীয় শহর: নদীর দেশের ইতিহাস, মানুষ আর গান।"
              : "From the kingdom of Chandradwip, Bakla and Bakerganj District to today's divisional city: the history, people and songs of river country."}
          </p>
        </div>
        <Link href="/barishal" className="btn-quiet justify-self-start">
          {bn ? "বরিশালের ইতিহাস পড়ুন" : "Read Barishal's history"}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </section>

      {/* ---------- Doctors and easy-bike fares, side by side on desktop ---------- */}
      {(specialties.length > 0 || fares.length > 0) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-8">
          {specialties.length > 0 && <HomeDoctors specialties={specialties} />}
          {fares.length > 0 && <HomeFares fares={fares} />}
        </div>
      )}
    </div>
  );
}

