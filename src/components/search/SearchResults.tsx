"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "@/lib/i18n";
import { useGetTransitSchedulesQuery } from "@/redux/features/transit/transitApi";
import { useGetDoctorsQuery } from "@/redux/features/healthcare/healthcareApi";
import { useGetProvidersQuery, useGetCommunityNoticesQuery } from "@/redux/features/services/servicesApi";
import { ArrowRight, Bus, Megaphone, Search, Ship, Stethoscope, Wrench, type LucideIcon } from "lucide-react";
import { CallButton, EmptyState, LoadingRows } from "@/components/sign";
import { localizeDepartureText } from "@/lib/time";

function useDebounced<T>(value: T, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

export default function SearchResults({ initialQuery }: { initialQuery: string }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const dq = useDebounced(q.trim());
  const skip = dq.length < 2;

  useEffect(() => {
    router.replace(dq ? `/search?q=${encodeURIComponent(dq)}` : "/search", { scroll: false });
  }, [dq, router]);

  const { data: schedules = [], isLoading: l1 } = useGetTransitSchedulesQuery({}, { skip });
  const { data: doctors = [], isFetching: l2 } = useGetDoctorsQuery({ search: dq }, { skip });
  const { data: providers = [], isFetching: l3 } = useGetProvidersQuery({ search: dq }, { skip });
  const { data: notices = [], isFetching: l4 } = useGetCommunityNoticesQuery({ search: dq }, { skip });

  const transit = useMemo(() => {
    const s = dq.toLowerCase();
    return schedules.filter((x) =>
      [x.vehicleName, x.vehicleNameBn, x.route.destination, x.route.destinationBn, x.route.origin, x.route.originBn, x.operator?.name]
        .some((v) => v && v.toLowerCase().includes(s))
    );
  }, [schedules, dq]);

  const loading = l1 || l2 || l3 || l4;
  const total = transit.length + doctors.length + providers.length + notices.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="lettering mb-3 text-4xl text-ink">{bn ? "খুঁজুন" : "Search"}</h1>
        <label className="relative block">
          <span className="sr-only">{bn ? "খুঁজুন" : "Search"}</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            autoFocus
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={bn ? "লঞ্চের নাম, ডাক্তার, মিস্ত্রি, নোটিশ…" : "Launch, doctor, tradesperson, notice…"}
            className="field h-14 pl-11 text-lg"
          />
        </label>
      </div>

      {skip ? (
        <p className="text-ink-mute">{bn ? "অন্তত দুটি অক্ষর লিখুন।" : "Type at least two letters."}</p>
      ) : loading ? (
        <LoadingRows rows={5} />
      ) : total === 0 ? (
        <EmptyState message={bn ? `"${dq}" এর জন্য কিছু পাওয়া যায়নি।` : `Nothing found for "${dq}".`} />
      ) : (
        <div className="space-y-8">
          <Group icon={Ship} title={bn ? "যাতায়াত" : "Transit"} href="/transit" count={transit.length}>
            {transit.slice(0, 6).map((x) => (
              <Row
                key={`t${x.id}`}
                icon={x.route.transitType === "LAUNCH" ? Ship : Bus}
                title={bn && x.vehicleNameBn ? x.vehicleNameBn : x.vehicleName}
                sub={`${bn && x.route.destinationBn ? x.route.destinationBn : x.route.destination} · ${localizeDepartureText(x.departureTime, locale)}`}
                phone={x.counterPhone}
              />
            ))}
          </Group>
          <Group icon={Stethoscope} title={bn ? "ডাক্তার" : "Doctors"} href="/healthcare" count={doctors.length}>
            {doctors.slice(0, 6).map((d) => (
              <Row
                key={`d${d.id}`}
                icon={Stethoscope}
                title={bn && d.nameBn ? d.nameBn : d.name}
                sub={bn && d.specialty?.nameBn ? d.specialty.nameBn : d.specialty?.name ?? d.designation}
                phone={d.chambers[0]?.serialPhone}
              />
            ))}
          </Group>
          <Group icon={Wrench} title={bn ? "মিস্ত্রি ও সেবা" : "Services"} href="/services" count={providers.length}>
            {providers.slice(0, 6).map((p) => (
              <Row key={`p${p.id}`} icon={Wrench} title={bn ? p.nameBn : p.name} sub={bn ? p.areaBn : p.area} phone={p.phone} />
            ))}
          </Group>
          <Group icon={Megaphone} title={bn ? "নোটিশ" : "Notices"} href="/services?tab=notices" count={notices.length}>
            {notices.slice(0, 6).map((n) => (
              <Row key={`n${n.id}`} icon={Megaphone} title={bn ? n.titleBn : n.titleEn} sub={n.sourceOrganization} phone={n.actionPhone} />
            ))}
          </Group>
        </div>
      )}
    </div>
  );
}

function Group({ icon: Icon, title, href, count, children }: { icon: LucideIcon; title: string; href: string; count: number; children: React.ReactNode }) {
  const { locale, toBnDigits } = useLocale();
  if (!count) return null;
  return (
    <section>
      <div className="mb-2 flex items-end justify-between">
        <h2 className="lettering-semi flex items-center gap-2 text-xl text-ink">
          <Icon className="h-5 w-5 text-brand" aria-hidden /> {title}
          <span className="tabular text-base text-ink-faint">{toBnDigits(count)}</span>
        </h2>
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
          {locale === "bn" ? "সব দেখুন" : "See all"} <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <ul className="ruled overflow-hidden rounded-md border border-line">{children}</ul>
    </section>
  );
}

function Row({ icon: Icon, title, sub, phone }: { icon: LucideIcon; title: string; sub?: string; phone?: string }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <Icon className="h-5 w-5 shrink-0 text-ink-faint" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-ink">{title}</p>
        {sub && <p className="truncate text-sm text-ink-mute">{sub}</p>}
      </div>
      {phone && <CallButton phone={phone} label="" className="w-11 px-0" />}
    </li>
  );
}
