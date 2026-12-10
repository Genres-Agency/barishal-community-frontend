"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Footprints, History, Landmark, MapPin, Music, Users, Waves } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { SectionHead } from "@/components/sign";
import { PLACES, heroFocus } from "@/lib/places";
import {
  CULTURE,
  FACTS,
  INTRO,
  NAME_ORIGIN,
  PEOPLE,
  RIVERS,
  SOURCES,
  TIMELINE,
  UPAZILAS,
  type SourceKey,
} from "@/lib/barishal-history";

const SOURCE_KEYS = Object.keys(SOURCES) as SourceKey[];
const heroPlace = PLACES.find((p) => p.id === "kirtankhola") ?? PLACES[0];

/** Footnote markers that jump to the numbered source list at the foot of the page. */
function Cite({ keys }: { keys: SourceKey[] }) {
  const { toBnDigits, locale } = useLocale();
  return (
    <span className="ml-1 whitespace-nowrap align-super text-[0.7em] font-semibold">
      {keys.map((k, i) => {
        const n = SOURCE_KEYS.indexOf(k) + 1;
        return (
          <React.Fragment key={k}>
            {i > 0 && <span className="text-brand">,&nbsp;</span>}
            <a
              href={`#src-${k}`}
              className="text-brand hover:underline"
              aria-label={(locale === "bn" ? "সূত্র " : "Source ") + SOURCES[k].label}
            >
              {locale === "bn" ? toBnDigits(n) : n}
            </a>
          </React.Fragment>
        );
      })}
    </span>
  );
}

export default function BarishalHistory() {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const t = (v: { bn: string; en: string }) => (bn ? v.bn : v.en);

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* ---------- Board: river photo under a flat ink wash, like the home hero ---------- */}
      <header className="board isolate overflow-hidden">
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
        <div className="absolute inset-0 -z-10 bg-ink/[0.7]" aria-hidden />
        <div className="flex min-h-[280px] flex-col px-5 py-6 sm:min-h-[340px] sm:px-8 sm:py-9">
          <div className="flex-1">
            <BookOpen className="mb-3 h-7 w-7 text-white/85" strokeWidth={2.2} aria-hidden />
            <h1 className="lettering text-[2.5rem] sm:text-6xl">{bn ? "বরিশাল পরিচিতি" : "About Barishal"}</h1>
            <p className="mt-3 max-w-[58ch] text-white/90 sm:text-lg">{t(INTRO)}</p>
          </div>
          <p className="mt-5 flex flex-wrap items-center gap-x-2 text-xs text-white/75">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="font-semibold text-white/90">{bn ? `ছবি: ${heroPlace.nameBn}` : `Photo: ${heroPlace.nameEn}`}</span>
            <span aria-hidden>·</span>
            <a href={heroPlace.image.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
              {heroPlace.image.author}, {heroPlace.image.license}
            </a>
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10 [&>*]:min-w-0">
        <article className="space-y-10">
          {/* Name */}
          <section aria-labelledby="name-title">
            <SectionHead id="name-title" title={bn ? "নামের গল্প" : "The name"} icon={Landmark} />
            <div className="max-w-[68ch] space-y-3 text-ink-soft">
              {NAME_ORIGIN.paragraphs.map((p, i) => (
                <p key={i}>
                  {t(p)}
                  {i === NAME_ORIGIN.paragraphs.length - 1 && <Cite keys={NAME_ORIGIN.sources} />}
                </p>
              ))}
            </div>
          </section>

          {/* Timeline */}
          <section aria-labelledby="timeline-title">
            <SectionHead id="timeline-title" title={bn ? "ইতিহাসের পথ ধরে" : "Through the centuries"} icon={History} />
            <ol className="ruled rounded-md border border-line">
              {TIMELINE.map((e) => (
                <li key={e.when.en} className="grid gap-1 px-4 py-4 sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:gap-5 sm:px-5">
                  <p className={`lettering tabular leading-tight text-ink ${e.when.en.length > 6 ? "text-lg sm:text-xl" : "text-[1.75rem]"}`}>{t(e.when)}</p>
                  <div>
                    <h3 className="lettering-semi text-lg text-brand">{t(e.title)}</h3>
                    <p className="mt-1 max-w-[64ch] text-ink-soft">
                      {t(e.text)}
                      <Cite keys={e.sources} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Rivers */}
          <section aria-labelledby="rivers-title">
            <SectionHead id="rivers-title" title={bn ? "নদীর শহর" : "A city of rivers"} icon={Waves} />
            <p className="max-w-[68ch] text-ink-soft">
              {t(RIVERS.text)}
              <Cite keys={RIVERS.sources} />
            </p>
            <p className="mt-3 text-ink">
              <span className="font-semibold">{bn ? "প্রধান নদী: " : "Main rivers: "}</span>
              {RIVERS.rivers.map((r) => t(r)).join(bn ? ", " : ", ")}
            </p>
            <Link href="/transit" className="mt-4 inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
              {bn ? "আজকের লঞ্চ ও বাসের কাউন্টার দেখুন" : "See today's launch and bus counters"}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </section>

          {/* People */}
          <section aria-labelledby="people-title">
            <SectionHead id="people-title" title={bn ? "বরিশালের মানুষ" : "People of Barishal"} icon={Users} />
            <dl className="ruled rounded-md border border-line">
              {PEOPLE.map((p) => (
                <div key={p.name.en} className="px-4 py-3 sm:grid sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-5 sm:px-5">
                  <dt className="font-semibold text-ink">{t(p.name)}</dt>
                  <dd className="text-ink-soft">{t(p.note)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-xs text-ink-mute">
              {bn ? "তালিকাটি উইকিপিডিয়ার ‘বরিশাল জেলা’ নিবন্ধ থেকে নেওয়া, সম্পূর্ণ নয়।" : "Taken from Wikipedia's Barisal District article; not a complete list."}
              <Cite keys={["wikiDistrict"]} />
            </p>
          </section>

          {/* Culture */}
          <section aria-labelledby="culture-title">
            <SectionHead id="culture-title" title={bn ? "গান আর পালা" : "Songs and plays"} icon={Music} />
            <p className="max-w-[68ch] text-ink-soft">
              {t(CULTURE.text)}
              <Cite keys={CULTURE.sources} />
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-semibold text-ink">
              {CULTURE.forms.map((f) => (
                <li key={f.en} className="flex items-center gap-4 [&:first-child>span]:hidden">
                  <span className="text-ink-faint" aria-hidden>·</span>
                  {t(f)}
                </li>
              ))}
            </ul>
          </section>

          {/* Sources */}
          <section aria-labelledby="sources-title" className="border-t border-line pt-6">
            <h2 id="sources-title" className="lettering-semi text-xl text-ink">{bn ? "তথ্যসূত্র" : "Sources"}</h2>
            <p className="mt-1 max-w-[68ch] text-sm text-ink-mute">
              {bn
                ? "সূত্রগুলোর মধ্যে যেখানে তথ্য মেলেনি (যেমন শহরের জনসংখ্যা), সেটি এখানে রাখা হয়নি।"
                : "Where the sources disagree (the city's population, for one), the figure is left out."}
            </p>
            <ol className="mt-3 space-y-1.5 text-sm">
              {SOURCE_KEYS.map((k, i) => (
                <li key={k} id={`src-${k}`} className="scroll-mt-24 target:bg-marigold-50">
                  <span className="tabular mr-2 font-semibold text-ink-mute">{bn ? toBnDigits(i + 1) : i + 1}.</span>
                  <a href={SOURCES[k].url} target="_blank" rel="noopener noreferrer" className="text-brand underline-offset-2 hover:underline">
                    {SOURCES[k].label}
                  </a>
                </li>
              ))}
            </ol>
          </section>
        </article>

        {/* ---------- At a glance ---------- */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <section aria-labelledby="glance-title">
            <SectionHead id="glance-title" title={bn ? "এক নজরে" : "At a glance"} icon={MapPin} />
            <dl className="ruled rounded-md border border-line">
              {FACTS.map((f) => (
                <div key={f.label.en} className="px-4 py-3">
                  <dt className="text-xs text-ink-mute">{t(f.label)}</dt>
                  <dd className="font-semibold text-ink">
                    {t(f.value)}
                    <Cite keys={[f.source]} />
                  </dd>
                </div>
              ))}
              <div className="px-4 py-3">
                <dt className="text-xs text-ink-mute">{bn ? "উপজেলাগুলো" : "The upazilas"}</dt>
                <dd className="text-ink-soft">{UPAZILAS.map((u) => t(u)).join(", ")}</dd>
              </div>
            </dl>
          </section>

          <nav aria-label={bn ? "আরও দেখুন" : "See also"} className="overflow-hidden rounded-md border border-line">
            <Link href="/#places-title" className="group flex items-center gap-3 bg-paper px-4 py-3.5 transition-colors hover:bg-brand hover:text-white">
              <Footprints className="h-5 w-5 shrink-0 text-brand group-hover:text-white" aria-hidden />
              <span className="flex-1 font-semibold">{bn ? "বরিশালে ঘুরে আসুন" : "Places to visit"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/transit?tab=kuakata" className="group flex items-center gap-3 border-t border-line bg-paper px-4 py-3.5 transition-colors hover:bg-brand hover:text-white">
              <Waves className="h-5 w-5 shrink-0 text-brand group-hover:text-white" aria-hidden />
              <span className="flex-1 font-semibold">{bn ? "বরিশাল থেকে কুয়াকাটা" : "Barishal to Kuakata"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </nav>
        </aside>
      </div>
    </div>
  );
}
