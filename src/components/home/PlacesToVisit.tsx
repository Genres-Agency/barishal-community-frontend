"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarClock, MapPin, Navigation } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { PLACES, mapsHref, type Place } from "@/lib/places";
import { SectionHead } from "@/components/sign";

/** "ঘুরে আসুন": places in and around Barishal, with real photos and how to go. */
export default function PlacesToVisit() {
  const { locale } = useLocale();
  const bn = locale === "bn";

  return (
    <section aria-labelledby="places-title">
      <SectionHead id="places-title" title={bn ? "বরিশালে ঘুরে আসুন" : "Places to visit"} icon={MapPin} />
      <p className="mb-4 max-w-2xl text-ink-mute">
        {bn
          ? "শহরের ভেতরে ও আশেপাশে দেখার মতো জায়গা। দূরত্ব সদর রোড থেকে আনুমানিক।"
          : "Worth seeing in and around the city. Distances are approximate, from Sadar Road."}
      </p>

      <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 sm:overflow-visible sm:px-0 lg:grid-cols-4">
        {PLACES.map((p, i) => (
          <PlaceItem key={p.id} place={p} bn={bn} priority={i < 2} />
        ))}
      </ul>
    </section>
  );
}

function PlaceItem({ place: p, bn, priority }: { place: Place; bn: boolean; priority: boolean }) {
  const { toBnDigits } = useLocale();
  const distance =
    p.distanceKm === 0
      ? bn
        ? "শহরের ভেতরে"
        : "In the city"
      : bn
        ? `প্রায় ${toBnDigits(p.distanceKm)} কিমি`
        : `About ${p.distanceKm} km`;

  return (
    <li className="w-[78%] shrink-0 snap-start xs:w-[68%] sm:w-auto">
      <article className="flex h-full flex-col">
        <figure>
          <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-paper-sunk">
            <Image
              src={p.image.src}
              alt={bn ? `${p.nameBn}, ${p.areaBn}` : `${p.nameEn}, ${p.areaEn}`}
              fill
              sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 78vw"
              className="object-cover"
              priority={priority}
            />
            <span className="absolute left-2 top-2 rounded-sm bg-ink/80 px-1.5 py-px text-xs font-semibold text-white">
              {distance}
            </span>
          </div>
          <figcaption className="mt-1 truncate text-xs text-ink-faint">
            {bn ? "ছবি" : "Photo"}:{" "}
            <a href={p.image.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink-mute hover:underline">
              {p.image.author}, {p.image.license}
            </a>
          </figcaption>
        </figure>

        <h3 className="lettering-semi mt-2 text-xl text-ink">{bn ? p.nameBn : p.nameEn}</h3>
        <p className="text-sm text-ink-mute">
          {bn ? p.kindBn : p.kindEn} · {bn ? p.areaBn : p.areaEn}
        </p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{bn ? p.aboutBn : p.aboutEn}</p>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink">
          <CalendarClock className="h-4 w-4 shrink-0 text-brand" aria-hidden />
          <span>
            <span className="text-ink-mute">{bn ? "ভালো সময়: " : "Best time: "}</span>
            {bn ? p.bestBn : p.bestEn}
          </span>
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-sm font-semibold">
          <a
            href={mapsHref(p.mapQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-brand hover:underline"
          >
            <Navigation className="h-4 w-4" aria-hidden />
            {bn ? "ম্যাপে পথ দেখুন" : "Directions"}
          </a>
          {p.href && (
            <Link href={p.href} className="inline-flex min-h-[40px] items-center gap-1 text-ink hover:underline">
              {bn ? "যাতায়াত" : "Getting there"}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </div>
      </article>
    </li>
  );
}
