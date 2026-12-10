"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CircleDashed,
  Clock3,
  Info,
  PhoneCall,
  Search,
  SearchX,
  type LucideIcon,
} from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { telHref } from "@/lib/site";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* PageBoard: the painted signboard that names a section.             */
/* ------------------------------------------------------------------ */
export function PageBoard({
  icon: Icon,
  title,
  subtitle,
  actions,
  tone = "brand",
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  tone?: "brand" | "lal";
}) {
  return (
    <header className={cn(tone === "lal" ? "board-lal" : "board", "px-5 py-6 sm:px-8 sm:py-8")}>
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <Icon className="mb-3 h-7 w-7 text-white/85" strokeWidth={2.2} aria-hidden />
          <h1 className="lettering text-3xl sm:text-4xl lg:text-5xl">{title}</h1>
          {subtitle && <p className="mt-3 max-w-[60ch] text-base text-white/85">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* TabStrip: underlined section tabs, horizontally scrollable.        */
/* ------------------------------------------------------------------ */
export type TabDef<T extends string> = { id: T; label: string; icon: LucideIcon; count?: number | string };

export function TabStrip<T extends string>({
  tabs,
  active,
  onChange,
  label,
}: {
  tabs: TabDef<T>[];
  active: T;
  onChange: (id: T) => void;
  label: string;
}) {
  const { toBnDigits } = useLocale();
  return (
    <div className="sticky top-[var(--header-h)] z-30 -mx-4 border-b border-line bg-paper/95 px-4 backdrop-blur-sm sm:mx-0 sm:px-0">
      <div role="tablist" aria-label={label} className="no-scrollbar flex gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === active;
          return (
            <button
              key={tab.id}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={cn(
                "relative flex min-h-[52px] shrink-0 items-center gap-2 px-3 text-sm font-semibold transition-colors sm:px-4",
                isActive ? "text-brand" : "text-ink-mute hover:text-ink"
              )}
            >
              <Icon className="h-[18px] w-[18px]" aria-hidden />
              <span className="whitespace-nowrap">{tab.label}</span>
              {tab.count !== undefined && (
                <span className={cn("tabular text-xs", isActive ? "text-brand" : "text-ink-faint")}>
                  {typeof tab.count === "number" ? toBnDigits(tab.count) : tab.count}
                </span>
              )}
              <span
                aria-hidden
                className={cn("absolute inset-x-2 bottom-0 h-[3px] rounded-t-sm", isActive ? "bg-brand" : "bg-transparent")}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Keeps a tab in sync with `?tab=` so every tab is linkable and crawlable. */
export function useUrlTab<T extends string>(initial: T, allowed: readonly T[]) {
  const [tab, setTab] = React.useState<T>(allowed.includes(initial) ? initial : allowed[0]);
  const change = React.useCallback((next: T) => {
    setTab(next);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", next);
      window.history.replaceState(null, "", url.toString());
    } catch {
      /* ignore */
    }
  }, []);
  return [tab, change] as const;
}

/* ------------------------------------------------------------------ */
/* Callout: one-line notices. Never a colored side stripe.            */
/* ------------------------------------------------------------------ */
export function Callout({
  tone = "info",
  title,
  children,
  icon,
}: {
  tone?: "info" | "warn" | "urgent";
  title?: React.ReactNode;
  children?: React.ReactNode;
  icon?: LucideIcon;
}) {
  const Icon = icon ?? (tone === "info" ? Info : AlertTriangle);
  const styles = {
    info: "bg-brand-50 text-brand-900",
    warn: "bg-marigold-50 text-marigold-900",
    urgent: "bg-lal-50 text-lal-800",
  }[tone];
  const iconColor = { info: "text-brand", warn: "text-marigold-800", urgent: "text-lal" }[tone];
  return (
    <div className={cn("flex gap-3 rounded-md px-4 py-3 text-sm", styles)}>
      <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", iconColor)} aria-hidden />
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && "mt-0.5", "opacity-90")}>{children}</div>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* VerifyTag: provenance, icon + text, never color alone.             */
/* ------------------------------------------------------------------ */
export function VerifyTag({ status, className }: { status?: string; className?: string }) {
  const { t, locale } = useLocale();
  if (!status) return null;
  if (status === "VERIFIED") {
    return (
      <span className={cn("inline-flex items-center gap-1 text-xs font-medium text-brand", className)}>
        <BadgeCheck className="h-4 w-4" aria-hidden />
        {t.common.verified}
      </span>
    );
  }
  if (status === "PENDING_REVIEW") {
    return (
      <span className={cn("inline-flex items-center gap-1 text-xs font-medium text-ink-mute", className)}>
        <Clock3 className="h-4 w-4" aria-hidden />
        {t.common.pendingReview}
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs font-medium text-marigold-800", className)}>
      <CircleDashed className="h-4 w-4" aria-hidden />
      {locale === "bn" ? "যাচাই বাকি" : "Unverified"}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* CallButton: the product's primary action.                          */
/* ------------------------------------------------------------------ */
export function CallButton({
  phone,
  label,
  showNumber = false,
  variant = "call",
  className,
  id,
}: {
  phone: string;
  label?: string;
  showNumber?: boolean;
  variant?: "call" | "urgent" | "quiet" | "primary";
  className?: string;
  id?: string;
}) {
  const { t, toBnDigits } = useLocale();
  const cls = { call: "btn-call", urgent: "btn-urgent", quiet: "btn-quiet", primary: "btn-primary" }[variant];
  return (
    <a
      id={id}
      href={telHref(phone)}
      aria-label={label === "" ? `${t.common.callNow} ${phone}` : undefined}
      className={cn(cls, "whitespace-nowrap", className)}
    >
      <PhoneCall className="h-4 w-4" aria-hidden />
      {label !== "" && <span>{label ?? t.common.callNow}</span>}
      {showNumber && <span className="tabular font-normal opacity-80">{toBnDigits(phone)}</span>}
    </a>
  );
}

/* ------------------------------------------------------------------ */
/* SectionHead                                                         */
/* ------------------------------------------------------------------ */
export function SectionHead({
  icon: Icon,
  title,
  href,
  linkLabel,
  id,
  as: Tag = "h2",
}: {
  icon?: LucideIcon;
  title: string;
  href?: string;
  linkLabel?: string;
  id?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className="band mb-3">
      <Tag id={id} className="lettering flex items-center gap-2 text-xl sm:text-2xl">
        {Icon && <Icon className="h-5 w-5 shrink-0 text-white/85" aria-hidden />}
        {title}
      </Tag>
      {href && linkLabel && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-white hover:underline">
          {linkLabel}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* SearchField                                                         */
/* ------------------------------------------------------------------ */
export function SearchField({
  value,
  onChange,
  placeholder,
  id,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  id?: string;
  className?: string;
}) {
  return (
    <label className={cn("relative block", className)}>
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-faint" aria-hidden />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="field pl-10"
      />
    </label>
  );
}

/* ------------------------------------------------------------------ */
/* Loading & empty                                                     */
/* ------------------------------------------------------------------ */
export function LoadingRows({ rows = 4 }: { rows?: number }) {
  const { t } = useLocale();
  return (
    <div aria-busy="true" aria-live="polite" className="rounded-md border border-line">
      <span className="sr-only">{t.common.loading}</span>
      <div className="ruled">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4">
            <div className="h-4 w-16 animate-pulse rounded-sm bg-paper-sunk" />
            <div className="h-4 flex-1 animate-pulse rounded-sm bg-paper-wash" />
            <div className="hidden h-9 w-24 animate-pulse rounded-md bg-paper-wash sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyState({ message, action }: { message?: string; action?: React.ReactNode }) {
  const { t } = useLocale();
  return (
    <div className="flex flex-col items-center gap-3 rounded-md border border-dashed border-line-strong px-6 py-12 text-center">
      <SearchX className="h-8 w-8 text-ink-faint" aria-hidden />
      <p className="text-base text-ink-mute">{message ?? t.common.noResults}</p>
      {action}
    </div>
  );
}

/** A labelled value: small label above, strong value below. */
export function Fact({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-ink-mute">{label}</dt>
      <dd className="font-semibold text-ink">{children}</dd>
    </div>
  );
}
