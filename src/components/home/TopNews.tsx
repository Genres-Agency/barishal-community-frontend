"use client";

import React from "react";
import { Newspaper } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useGetTopNewsQuery, type TopNewsItem } from "@/redux/features/news/newsApi";
import { EmptyState, LoadingRows, SectionHead } from "@/components/sign";
import { cn } from "@/lib/utils";

function useAgo() {
  const { locale } = useLocale();
  const rtf = new Intl.RelativeTimeFormat(locale === "bn" ? "bn-BD" : "en", { numeric: "auto" });
  return (iso: string | null) => {
    if (!iso) return "";
    const mins = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
    if (Math.abs(mins) < 60) return rtf.format(mins, "minute");
    const h = Math.round(mins / 60);
    if (Math.abs(h) < 36) return rtf.format(h, "hour");
    return rtf.format(Math.round(h / 24), "day");
  };
}

/** "আজকের বরিশাল": top local news, picked by autopilot or by an admin. */
export default function TopNews() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const ago = useAgo();
  // Refresh quietly every 10 minutes while the page is open.
  const { data, isLoading, isError } = useGetTopNewsQuery(undefined, { pollingInterval: 10 * 60_000 });
  const items = data?.items ?? [];

  return (
    <section aria-labelledby="news-title">
      <SectionHead id="news-title" title={bn ? "আজকের বরিশাল খবর" : "Barishal news today"} icon={Newspaper} />
      {data?.updatedAt && (
        <p className="-mt-1 mb-3 text-sm text-ink-mute" suppressHydrationWarning>
          {bn ? "সংবাদপত্র থেকে বাছাই করা · হালনাগাদ " : "Picked from local papers · updated "}
          {ago(data.updatedAt)}
        </p>
      )}

      {isLoading ? (
        <LoadingRows rows={6} />
      ) : isError || items.length === 0 ? (
        <EmptyState message={bn ? "এই মুহূর্তে খবর দেখানো যাচ্ছে না। একটু পরে আবার দেখুন।" : "No news to show right now. Check back soon."} />
      ) : (
        <ol className="ruled rounded-md border border-line">
          {items.map((item, i) => (
            <NewsRow key={item.id} item={item} rank={i + 1} ago={ago} />
          ))}
        </ol>
      )}
    </section>
  );
}

function NewsRow({ item, rank, ago }: { item: TopNewsItem; rank: number; ago: (iso: string | null) => string }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const urgent = item.severity === "EMERGENCY";
  const warning = item.severity === "WARNING";
  const others = item.coverage - 1;

  return (
    <li className={cn("flex gap-3 px-4 py-3 sm:gap-4 sm:px-5", urgent && "bg-lal-50")}>
      <span className="lettering tabular w-6 shrink-0 pt-0.5 text-right text-xl text-ink-faint" aria-hidden>
        {bn ? toBnDigits(rank) : rank}
      </span>
      <div className="min-w-0 flex-1">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline font-semibold leading-snug text-ink hover:text-brand"
        >
          {(urgent || warning) && (
            <span
              className={cn(
                "mr-1.5 inline-flex rounded-sm px-1.5 py-px align-[2px] text-xs font-bold",
                urgent ? "bg-lal text-white" : "bg-marigold-100 text-marigold-900",
              )}
            >
              {urgent ? (bn ? "জরুরি" : "Urgent") : bn ? "সতর্কতা" : "Alert"}
            </span>
          )}
          {item.title}
          <span className="sr-only">{bn ? " (নতুন ট্যাবে খুলবে)" : " (opens in a new tab)"}</span>
        </a>
        <p className="mt-0.5 text-sm text-ink-mute" suppressHydrationWarning>
          {item.publisher} · {ago(item.publishedAt)}
          {others > 0 && (
            <span className="text-ink-soft">
              {" · "}
              {bn ? `আরও ${toBnDigits(others)}টি পত্রিকায়` : `in ${others} more paper${others > 1 ? "s" : ""}`}
            </span>
          )}
        </p>
      </div>
    </li>
  );
}
