"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Megaphone, PhoneCall } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { telHref } from "@/lib/site";
import { cn } from "@/lib/utils";
import {
  type AdPlacement,
  type SponsoredItem,
  trackSponsored,
  useGetSponsoredQuery,
} from "@/redux/features/sponsored/sponsoredApi";

/**
 * Up to two paid listings for one list. Always labelled "বিজ্ঞাপন / Sponsored",
 * always a real phone number, and silent (renders nothing) when unsold, unless
 * `pitch` is set, in which case one quiet "advertise here" line shows instead.
 */
export default function SponsoredSlot({
  placement,
  scope,
  pitch = false,
  className,
}: {
  placement: AdPlacement;
  scope?: string | null;
  pitch?: boolean;
  className?: string;
}) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const { data = [], isError } = useGetSponsoredQuery({ placement, scope: scope || undefined });

  if (isError) return null;
  if (data.length === 0) {
    if (!pitch) return null;
    return (
      <p className={cn("flex items-center gap-1.5 text-sm text-ink-mute", className)}>
        <Megaphone className="h-4 w-4 shrink-0" aria-hidden />
        {bn ? "আপনার ব্যবসা এখানে দেখাতে চান?" : "Want your business shown here?"}
        <Link href={`/advertise?placement=${placement}`} className="font-semibold text-brand hover:underline">
          {bn ? "বিজ্ঞাপন দিন" : "Advertise"}
        </Link>
      </p>
    );
  }

  return (
    <aside aria-label={bn ? "বিজ্ঞাপন" : "Sponsored"} className={cn("space-y-2", className)}>
      {data.map((item) => (
        <SponsoredCard key={item.id} item={item} />
      ))}
    </aside>
  );
}

function SponsoredCard({ item }: { item: SponsoredItem }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const title = bn ? item.title : item.titleEn || item.title;
  const subtitle = bn ? item.subtitle : item.subtitleEn || item.subtitle;
  const external = item.link ? /^https?:\/\//i.test(item.link) : false;

  return (
    <div className="flex flex-col gap-3 rounded-md border border-line-strong bg-paper-wash px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
      <div className="flex min-w-0 flex-1 gap-3">
        {item.imageUrl && (
          // Plain <img>: advertiser images come from any https host, and this stays light on 3G.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt=""
            loading="lazy"
            className="h-12 w-12 shrink-0 rounded-md border border-line object-cover"
          />
        )}
        <div className="min-w-0">
          <p className="mb-0.5 text-xs font-bold uppercase tracking-wide text-ink-mute">
            {bn ? "বিজ্ঞাপন" : "Sponsored"}
          </p>
          <p className="font-semibold leading-snug text-ink">{title}</p>
          {subtitle && <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {item.link &&
          (external ? (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() => trackSponsored(item.id, "link")}
              className="btn-quiet"
            >
              {bn ? "বিস্তারিত" : "Details"}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          ) : (
            <Link href={item.link} onClick={() => trackSponsored(item.id, "link")} className="btn-quiet">
              {bn ? "বিস্তারিত" : "Details"}
            </Link>
          ))}
        <a href={telHref(item.phone)} onClick={() => trackSponsored(item.id, "call")} className="btn-call whitespace-nowrap">
          <PhoneCall className="h-4 w-4" aria-hidden />
          <span>{bn ? "কল করুন" : "Call"}</span>
          <span className="tabular font-normal opacity-80">{toBnDigits(item.phone)}</span>
        </a>
      </div>
    </div>
  );
}
