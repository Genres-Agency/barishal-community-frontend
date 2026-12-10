"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bus, ExternalLink, MapPin, Route, Ship, Ticket } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useGetTransitDirectoryQuery, type DirectoryOperator } from "@/redux/features/transit/transitApi";
import { CallButton, EmptyState, LoadingRows, SearchField, VerifyTag } from "@/components/sign";
import { telHref } from "@/lib/site";
import { cn } from "@/lib/utils";

type Kind = "BUS" | "LAUNCH";

const TERMINALS: Record<string, { bn: string; en: string }> = {
  BARISHAL_RIVER_PORT: { bn: "নদী বন্দর (লঞ্চ ঘাট)", en: "River port (launch ghat)" },
  NATHULLABAD_TERMINAL: { bn: "নথুল্লাবাদ টার্মিনাল", en: "Nathullabad terminal" },
  RUPATALI_TERMINAL: { bn: "রূপাতলী টার্মিনাল", en: "Rupatali terminal" },
  SADAR_ROAD: { bn: "সদর রোড", en: "Sadar Road" },
  ALEKANDA: { bn: "আলেকান্দা", en: "Alekanda" },
  CHANDMARI: { bn: "চাঁদমারী", en: "Chandmari" },
};
export const terminalLabel = (t: string, bn: boolean) => (TERMINALS[t] ? (bn ? TERMINALS[t].bn : TERMINALS[t].en) : "");

/** Distinct destinations away from Barishal, for a short "where they go" line. */
function destinations(op: DirectoryOperator, bn: boolean) {
  const names = new Set<string>();
  for (const r of op.routes) {
    const away = /বরিশাল|barishal|barisal/i.test(r.destination + r.destinationBn) ? (bn ? r.originBn : r.origin) : bn ? r.destinationBn : r.destination;
    names.add(away);
  }
  return [...names];
}

const TERMINAL_FILTERS: Record<Kind, { id: string; bn: string; en: string }[]> = {
  BUS: [
    { id: "ALL", bn: "সব টার্মিনাল", en: "All terminals" },
    { id: "NATHULLABAD_TERMINAL", bn: "নথুল্লাবাদ", en: "Nathullabad" },
    { id: "RUPATALI_TERMINAL", bn: "রূপাতলী", en: "Rupatali" },
  ],
  LAUNCH: [],
};

/**
 * Bus and launch companies as a rider uses them: which company goes where,
 * which counter to call, and where to buy a ticket online. No timetables:
 * times change often and the counter is the source of truth.
 */
export default function OperatorDirectory({ type }: { type: Kind }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [q, setQ] = useState("");
  const [terminal, setTerminal] = useState("ALL");
  const { data = [], isLoading, isError } = useGetTransitDirectoryQuery({ type });

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return data.filter((op) => {
      if (terminal !== "ALL" && !op.counters.some((c) => c.terminal === terminal) && !op.routes.some((r) => r.terminal === terminal)) return false;
      if (!needle) return true;
      return [op.name, op.nameBn, ...op.routes.flatMap((r) => [r.origin, r.originBn, r.destination, r.destinationBn])]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [data, q, terminal]);

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchField
          value={q}
          onChange={setQ}
          placeholder={type === "LAUNCH" ? (bn ? "কোম্পানি বা গন্তব্য (যেমন ঢাকা)" : "Company or destination") : bn ? "বাস কোম্পানি বা গন্তব্য" : "Bus company or destination"}
        />
        {TERMINAL_FILTERS[type].length > 0 && (
          <div className="segmented" role="group" aria-label={bn ? "টার্মিনাল" : "Terminal"}>
            {TERMINAL_FILTERS[type].map((f) => (
              <button key={f.id} type="button" aria-pressed={terminal === f.id} onClick={() => setTerminal(f.id)}>
                {bn ? f.bn : f.en}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm text-ink-mute">
        {bn
          ? "সময় প্রায়ই বদলায়, তাই সময়সূচি রাখা হয়নি। কাউন্টারে ফোন করে আজকের সময় ও সিট জেনে নিন, অথবা অনলাইনে টিকিট কাটুন।"
          : "Times change often, so we list contacts, not timetables. Call the counter for today's times and seats, or buy online."}
      </p>

      {isLoading ? (
        <LoadingRows rows={5} />
      ) : isError ? (
        <EmptyState message={bn ? "তালিকা আনা যায়নি। একটু পরে আবার চেষ্টা করুন।" : "Couldn't load the list. Try again shortly."} />
      ) : list.length === 0 ? (
        <EmptyState message={bn ? "এই খোঁজে কোনো কোম্পানি পাওয়া যায়নি" : "No company matches this search"} />
      ) : (
        <ul className="ruled rounded-md border border-line">
          {list.map((op) => (
            <OperatorRow key={op.id} op={op} type={type} />
          ))}
        </ul>
      )}
    </section>
  );
}

function OperatorRow({ op, type }: { op: DirectoryOperator; type: Kind }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const Icon = type === "LAUNCH" ? Ship : Bus;
  const goesTo = destinations(op, bn);

  return (
    <li className="grid gap-4 px-4 py-4 sm:px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] lg:items-start [&>*]:min-w-0">
      <div className="min-w-0">
        <h3 className="lettering-semi flex items-center gap-2 text-xl text-ink">
          <Icon className="h-5 w-5 shrink-0 text-brand" aria-hidden />
          {bn ? op.nameBn : op.name}
        </h3>
        {goesTo.length > 0 && (
          <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-soft">
            <Route className="mt-1 h-4 w-4 shrink-0 text-ink-mute" aria-hidden />
            <span>
              <span className="text-ink-mute">{bn ? "যায়: " : "To: "}</span>
              {goesTo.join(", ")}
            </span>
          </p>
        )}
        {op.notesBn && bn && <p className="mt-1 text-sm text-ink-mute">{op.notesBn}</p>}
        <VerifyTag status={op.verificationStatus} className="mt-2" />
      </div>

      <ul className="space-y-2">
        {op.counters.map((c) => (
          <li key={c.id} className="flex flex-col gap-2 rounded-md bg-paper-wash p-3 sm:flex-row sm:items-center sm:gap-3 sm:bg-transparent sm:p-0">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{bn ? c.nameBn : c.name}</p>
              {terminalLabel(c.terminal, bn) && (
                <p className="flex items-center gap-1 text-xs text-ink-mute">
                  <MapPin className="h-3.5 w-3.5" aria-hidden />
                  {terminalLabel(c.terminal, bn)}
                </p>
              )}
            </div>
            <CallButton phone={c.phone} showNumber className="w-full shrink-0 sm:w-auto" />
          </li>
        ))}
      </ul>

      <div className="flex lg:justify-end">
        {op.ticketUrl ? (
          <a href={op.ticketUrl} target="_blank" rel="noopener noreferrer" className="btn-quiet w-full sm:w-auto">
            <Ticket className="h-4 w-4" aria-hidden />
            {bn ? "অনলাইনে টিকিট" : "Buy ticket online"}
            <ExternalLink className="h-3.5 w-3.5 text-ink-mute" aria-hidden />
          </a>
        ) : (
          <p className="text-sm text-ink-mute">{bn ? "টিকিট কাউন্টারে" : "Tickets at the counter"}</p>
        )}
      </div>
    </li>
  );
}

/** Home-page version: a short list with one call and one ticket action per company. */
export function CounterQuickList() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [type, setType] = useState<Kind>("LAUNCH");
  const { data = [], isLoading } = useGetTransitDirectoryQuery({ type });

  return (
    <div>
      <div className="mb-3 segmented" role="group" aria-label={bn ? "যানবাহন" : "Mode"}>
        {(
          [
            ["LAUNCH", bn ? "লঞ্চ" : "Launch", Ship],
            ["BUS", bn ? "বাস" : "Bus", Bus],
          ] as const
        ).map(([id, label, Icon]) => (
          <button key={id} type="button" aria-pressed={type === id} onClick={() => setType(id)}>
            <Icon className="h-4 w-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>
      {isLoading ? (
        <LoadingRows rows={4} />
      ) : data.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="ruled rounded-md border border-line">
          {data.slice(0, 6).map((op) => {
            const c = op.counters[0];
            const to = destinations(op, bn);
            return (
              <li key={op.id} className="flex items-center gap-2 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{bn ? op.nameBn : op.name}</p>
                  <p className="truncate text-xs text-ink-mute">
                    {to.slice(0, 2).join(", ")}
                    {c && terminalLabel(c.terminal, bn) ? ` · ${terminalLabel(c.terminal, bn)}` : ""}
                  </p>
                </div>
                {op.ticketUrl && (
                  <a
                    href={op.ticketUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={bn ? `${op.nameBn}: অনলাইনে টিকিট` : `${op.name}: buy ticket online`}
                    className="btn-quiet h-10 min-h-0 w-10 shrink-0 px-0"
                  >
                    <Ticket className="h-4 w-4" aria-hidden />
                  </a>
                )}
                {c && (
                  <a
                    href={telHref(c.phone)}
                    aria-label={bn ? `${op.nameBn} কাউন্টারে কল করুন` : `Call ${op.name} counter`}
                    className="btn-call h-10 min-h-0 shrink-0 px-3"
                  >
                    {bn ? "কল" : "Call"}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Link
        href={type === "LAUNCH" ? "/transit?tab=launches" : "/transit?tab=buses"}
        className={cn("mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline")}
      >
        {bn ? "সব কোম্পানি ও কাউন্টার" : "All companies & counters"}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}
