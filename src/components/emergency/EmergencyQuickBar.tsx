"use client";

import React, { useState } from "react";
import { useLocale } from "@/lib/i18n";
import { HELPLINES, telHref } from "@/lib/site";
import { Ambulance, ChevronDown, Flame, Hospital, PhoneCall, ShieldAlert, Siren } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS = { siren: Siren, hospital: Hospital, ambulance: Ambulance, police: ShieldAlert, fire: Flame } as const;

/** Persistent helpline strip: red is reserved for this and other live states. */
export default function EmergencyQuickBar() {
  const { locale, toBnDigits } = useLocale();
  const [open, setOpen] = useState(false);
  const isBn = locale === "bn";

  return (
    <div className="border-b border-lal-100 bg-lal-50 text-lal-800">
      <div className="container flex min-h-[44px] items-center gap-2 text-sm">
        <Siren className="h-[18px] w-[18px] shrink-0 text-lal" aria-hidden />
        <span className="font-semibold">{isBn ? "জরুরি" : "Emergency"}</span>

        <a
          href="tel:999"
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-lal px-2.5 font-bold text-white hover:bg-lal-700"
        >
          <PhoneCall className="h-3.5 w-3.5" aria-hidden />
          <span className="tabular">{toBnDigits("999")}</span>
        </a>

        <span className="hidden truncate text-lal-800 sm:inline">
          {isBn ? "পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স" : "Police, fire, ambulance"}
        </span>

        <button
          id="emergency-drawer-toggle"
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="helpline-list"
          className="ml-auto inline-flex h-8 shrink-0 items-center gap-1 rounded-md px-2 font-semibold hover:bg-lal-100"
        >
          {isBn ? "সব হেল্পলাইন" : "All helplines"}
          <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} aria-hidden />
        </button>
      </div>

      {open && (
        <div id="helpline-list" className="container pb-3">
          <ul className="ruled overflow-hidden rounded-md border border-lal-100 bg-paper text-ink sm:grid sm:grid-cols-2 sm:gap-px sm:bg-lal-100 sm:[&>*+*]:border-t-0 lg:grid-cols-3">
            {HELPLINES.map((h) => {
              const Icon = ICONS[h.icon];
              return (
                <li key={h.id} className="flex items-center gap-3 bg-paper px-4 py-3">
                  <Icon className="h-5 w-5 shrink-0 text-lal" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{isBn ? h.nameBn : h.nameEn}</p>
                    <p className="text-xs text-ink-mute">
                      {isBn ? h.noteBn : h.noteEn}
                      {"placeholder" in h && h.placeholder && (
                        <span className="ml-1 font-semibold text-lal-700">· {isBn ? "নম্বর যাচাই বাকি" : "number unverified"}</span>
                      )}
                    </p>
                  </div>
                  <a href={telHref(h.phone)} className="btn-urgent min-h-[40px] shrink-0 px-3 text-sm">
                    <PhoneCall className="h-4 w-4" aria-hidden />
                    <span className="tabular">{toBnDigits(h.phone)}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
