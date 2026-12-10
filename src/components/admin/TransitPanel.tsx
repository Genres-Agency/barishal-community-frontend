"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { BadgeCheck, Bus, ChevronDown, ExternalLink, Pencil, Plus, Ship } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { EmptyState, LoadingRows, SearchField } from "@/components/sign";
import { DeleteButton, RecordForm, VerifyBadge, errMsg, verifyOptions, type Field } from "./RecordKit";
import { useAdminRecordSaveMutation, useAdminRecordsQuery } from "@/redux/features/admin/adminRecordsApi";
import { useGetFareGuideQuery } from "@/redux/features/transit/transitApi";

type View = "LAUNCH" | "BUS" | "fares";
const BASE = "transit/admin";

const TERMINALS: Record<string, { bn: string; en: string }> = {
  BARISHAL_RIVER_PORT: { bn: "নদী বন্দর (লঞ্চ ঘাট)", en: "River port (launch ghat)" },
  NATHULLABAD_TERMINAL: { bn: "নথুল্লাবাদ টার্মিনাল", en: "Nathullabad terminal" },
  RUPATALI_TERMINAL: { bn: "রূপাতলী টার্মিনাল", en: "Rupatali terminal" },
  SADAR_ROAD: { bn: "সদর রোড", en: "Sadar Road" },
  ALEKANDA: { bn: "আলেকান্দা", en: "Alekanda" },
  CHANDMARI: { bn: "চাঁদমারী", en: "Chandmari" },
  OTHER: { bn: "অন্যান্য", en: "Other" },
};
const TYPES: Record<string, { bn: string; en: string }> = {
  LAUNCH: { bn: "লঞ্চ", en: "Launch" },
  BUS: { bn: "বাস", en: "Bus" },
  FERRY: { bn: "ফেরি", en: "Ferry" },
  EASY_BIKE: { bn: "ইজি-বাইক", en: "Easy-bike" },
};
const opts = (m: Record<string, { bn: string; en: string }>, bn: boolean) => Object.entries(m).map(([value, l]) => ({ value, label: bn ? l.bn : l.en }));

interface AdminCounter {
  id: number;
  name: string;
  nameBn: string;
  terminal: string;
  address?: string | null;
  phone: string;
  isPrimary: boolean;
}
interface AdminRoute {
  id: number;
  origin: string;
  originBn?: string | null;
  destination: string;
  destinationBn?: string | null;
  transitType: string;
  terminal: string;
}
interface AdminOperator {
  id: number;
  name: string;
  nameBn?: string | null;
  transitType?: string | null;
  contactPhone?: string | null;
  ticketUrl?: string | null;
  verificationStatus: string;
  lastVerifiedAt?: string | null;
  counters: AdminCounter[];
  routes: AdminRoute[];
}

/** Admin: bus and launch companies with their counters and routes, and the easy-bike fare chart. */
export default function TransitPanel() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [view, setView] = useState<View>("LAUNCH");
  const views: { id: View; label: string }[] = [
    { id: "LAUNCH", label: bn ? "লঞ্চ কোম্পানি" : "Launch companies" },
    { id: "BUS", label: bn ? "বাস কোম্পানি" : "Bus companies" },
    { id: "fares", label: bn ? "ইজি-বাইক ভাড়া" : "Easy-bike fares" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="segmented max-w-full overflow-x-auto" role="group" aria-label={bn ? "যাতায়াত বিভাগ" : "Transport sections"}>
          {views.map((v) => (
            <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)} className="whitespace-nowrap">
              {v.label}
            </button>
          ))}
        </div>
        <Link href="/transit" className="btn-quiet" target="_blank">
          <ExternalLink className="h-4 w-4" aria-hidden />
          {bn ? "যাতায়াতের পাতা" : "Transport page"}
        </Link>
      </div>
      {view === "fares" ? <FaresView /> : <OperatorsView type={view} key={view} />}
    </div>
  );
}

function OperatorsView({ type }: { type: "LAUNCH" | "BUS" }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const { data = [], isLoading } = useAdminRecordsQuery(`${BASE}/operators`);
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  const operatorFields: Field[] = useMemo(
    () => [
      { key: "name", label: bn ? "নাম (ইংরেজি)" : "Name (English)", required: true },
      { key: "nameBn", label: bn ? "নাম (বাংলা)" : "Name (Bangla)" },
      { key: "transitType", label: bn ? "ধরন" : "Type", type: "select", required: true, options: opts({ LAUNCH: TYPES.LAUNCH, BUS: TYPES.BUS }, bn) },
      {
        key: "verificationStatus",
        label: bn ? "যাচাইয়ের অবস্থা" : "Verification",
        type: "select",
        required: true,
        options: verifyOptions(bn),
        hint: bn ? "কাউন্টারে ফোন করে মিলিয়ে তারপর \"যাচাই করা\" দিন।" : "Call the counter to confirm, then mark Verified.",
      },
      { key: "contactPhone", label: bn ? "প্রধান নম্বর" : "Main phone", type: "tel", hint: bn ? "কাউন্টার না থাকলে এই নম্বর দেখানো হয়" : "Shown when no counter is listed" },
      { key: "counterAddress", label: bn ? "প্রধান কাউন্টারের ঠিকানা" : "Main counter address" },
      { key: "ticketUrl", label: bn ? "অনলাইন টিকিটের লিংক" : "Online ticket link", hint: "https://…" },
      { key: "websiteUrl", label: bn ? "ওয়েবসাইট" : "Website", hint: "https://…" },
      { key: "notesBn", label: bn ? "যাত্রীদের জন্য নোট (বাংলা)" : "Note for riders (Bangla)", type: "textarea", wide: true },
    ],
    [bn],
  );

  const list = (data as AdminOperator[])
    .filter((o) => (o.transitType ?? o.routes[0]?.transitType) === type)
    .filter((o) => {
      const s = q.trim().toLowerCase();
      return !s || [o.name, o.nameBn, ...o.routes.flatMap((r) => [r.destination, r.destinationBn])].some((x) => x?.toLowerCase().includes(s));
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchField id="tr-admin-search" value={q} onChange={setQ} placeholder={bn ? "কোম্পানি বা গন্তব্য" : "Company or destination"} className="max-w-md flex-1" />
        <button type="button" className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" aria-hidden />
          {type === "LAUNCH" ? (bn ? "নতুন লঞ্চ কোম্পানি" : "New launch company") : bn ? "নতুন বাস কোম্পানি" : "New bus company"}
        </button>
      </div>
      {creating && (
        <RecordForm
          title={bn ? "নতুন কোম্পানি" : "New company"}
          fields={operatorFields}
          record={{ transitType: type, verificationStatus: "PENDING_REVIEW" }}
          path={`${BASE}/operators`}
          method="POST"
          onDone={() => setCreating(false)}
        />
      )}
      {isLoading ? (
        <LoadingRows rows={5} />
      ) : list.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <p className="text-sm text-ink-mute">
            {bn ? `${toBnDigits(list.length)}টি কোম্পানি` : `${list.length} companies`}
          </p>
          <ul className="ruled overflow-hidden rounded-md border border-line">
            {list.map((o) => (
              <OperatorRow key={o.id} op={o} fields={operatorFields} open={open === o.id} onToggle={() => setOpen(open === o.id ? null : o.id)} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function OperatorRow({ op, fields, open, onToggle }: { op: AdminOperator; fields: Field[]; open: boolean; onToggle: () => void }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const [editing, setEditing] = useState<string | null>(null);
  const [save, { isLoading }] = useAdminRecordSaveMutation();
  const Icon = (op.transitType ?? op.routes[0]?.transitType) === "LAUNCH" ? Ship : Bus;

  const counterFields: Field[] = [
    { key: "nameBn", label: bn ? "কাউন্টারের নাম (বাংলা)" : "Counter name (Bangla)", required: true },
    { key: "name", label: bn ? "কাউন্টারের নাম (ইংরেজি)" : "Counter name (English)", required: true },
    { key: "terminal", label: bn ? "টার্মিনাল" : "Terminal", type: "select", required: true, options: opts(TERMINALS, bn) },
    { key: "phone", label: bn ? "ফোন" : "Phone", type: "tel", required: true },
    { key: "address", label: bn ? "ঠিকানা" : "Address", wide: true },
    { key: "isPrimary", label: bn ? "প্রধান কাউন্টার (আগে দেখাবে)" : "Main counter (shown first)", type: "checkbox" },
  ];
  const routeFields: Field[] = [
    { key: "originBn", label: bn ? "কোথা থেকে (বাংলা)" : "From (Bangla)" },
    { key: "origin", label: bn ? "কোথা থেকে (ইংরেজি)" : "From (English)", required: true },
    { key: "destinationBn", label: bn ? "কোথায় (বাংলা)" : "To (Bangla)" },
    { key: "destination", label: bn ? "কোথায় (ইংরেজি)" : "To (English)", required: true },
    { key: "transitType", label: bn ? "ধরন" : "Type", type: "select", required: true, options: opts(TYPES, bn) },
    { key: "terminal", label: bn ? "বরিশালের টার্মিনাল" : "Barishal terminal", type: "select", required: true, options: opts(TERMINALS, bn) },
    { key: "viaStops", label: bn ? "যে পথে যায়" : "Via", wide: true },
  ];
  const checked = op.lastVerifiedAt ? new Date(op.lastVerifiedAt).toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short" }) : null;

  return (
    <li className="bg-paper">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-paper-wash sm:px-5">
        <Icon className="h-5 w-5 shrink-0 text-brand" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-ink">{bn && op.nameBn ? op.nameBn : op.name}</span>
          <span className="block text-sm text-ink-mute">
            {bn
              ? `${toBnDigits(op.counters.length)}টি কাউন্টার · ${toBnDigits(op.routes.length)}টি রুট`
              : `${op.counters.length} counters · ${op.routes.length} routes`}
            {checked && (bn ? ` · যাচাই ${checked}` : ` · checked ${checked}`)}
          </span>
        </span>
        <VerifyBadge status={op.verificationStatus} />
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-faint transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div className="space-y-4 border-t border-line bg-paper-wash px-4 py-4 sm:px-5">
          <div className="flex flex-wrap gap-2">
            {op.verificationStatus !== "VERIFIED" && (
              <button
                type="button"
                className="btn-primary"
                disabled={isLoading}
                onClick={async () => {
                  try {
                    await save({ path: `${BASE}/operators/${op.id}`, method: "PATCH", body: { verificationStatus: "VERIFIED" } }).unwrap();
                    toast.success(bn ? "যাচাই করা হিসেবে চিহ্নিত" : "Marked verified");
                  } catch (e) {
                    toast.error(errMsg(e, bn ? "হয়নি" : "Failed"));
                  }
                }}
              >
                <BadgeCheck className="h-4 w-4" aria-hidden />
                {bn ? "ফোনে যাচাই হয়েছে" : "Confirmed by phone"}
              </button>
            )}
            <button type="button" className="btn-quiet" onClick={() => setEditing("op")}>
              <Pencil className="h-4 w-4" aria-hidden />
              {bn ? "কোম্পানির তথ্য" : "Edit company"}
            </button>
            <button type="button" className="btn-quiet" onClick={() => setEditing("new-counter")}>
              <Plus className="h-4 w-4" aria-hidden />
              {bn ? "কাউন্টার যোগ" : "Add counter"}
            </button>
            <button type="button" className="btn-quiet" onClick={() => setEditing("new-route")}>
              <Plus className="h-4 w-4" aria-hidden />
              {bn ? "রুট যোগ" : "Add route"}
            </button>
            <DeleteButton path={`${BASE}/operators/${op.id}`} label={bn ? "কোম্পানি" : "Company"} />
          </div>

          {editing === "op" && <RecordForm title={bn ? "কোম্পানির তথ্য" : "Company"} fields={fields} record={op} path={`${BASE}/operators/${op.id}`} method="PATCH" onDone={() => setEditing(null)} />}
          {editing === "new-counter" && (
            <RecordForm title={bn ? "নতুন কাউন্টার" : "New counter"} fields={counterFields} record={{ terminal: op.routes[0]?.terminal ?? "OTHER" }} path={`${BASE}/operators/${op.id}/counters`} method="POST" onDone={() => setEditing(null)} />
          )}
          {editing === "new-route" && (
            <RecordForm
              title={bn ? "নতুন রুট" : "New route"}
              fields={routeFields}
              record={{ origin: "Barishal", originBn: "বরিশাল", transitType: op.transitType ?? "BUS", terminal: op.routes[0]?.terminal ?? "OTHER" }}
              path={`${BASE}/operators/${op.id}/routes`}
              method="POST"
              onDone={() => setEditing(null)}
            />
          )}

          <SubList title={bn ? "কাউন্টার" : "Counters"} empty={bn ? "কাউন্টার যোগ করা হয়নি। প্রধান নম্বর থাকলে সেটি দেখানো হয়।" : "No counters yet. The main phone is shown instead."}>
            {op.counters.map((c) =>
              editing === `c${c.id}` ? (
                <li key={c.id}>
                  <RecordForm title={bn ? "কাউন্টার সম্পাদনা" : "Edit counter"} fields={counterFields} record={c} path={`${BASE}/counters/${c.id}`} method="PATCH" onDone={() => setEditing(null)} />
                </li>
              ) : (
                <SubRow
                  key={c.id}
                  title={`${bn ? c.nameBn : c.name}${c.isPrimary ? (bn ? " · প্রধান" : " · main") : ""}`}
                  sub={`${TERMINALS[c.terminal]?.[bn ? "bn" : "en"] ?? c.terminal} · ${c.phone}`}
                  onEdit={() => setEditing(`c${c.id}`)}
                  deletePath={`${BASE}/counters/${c.id}`}
                  deleteLabel={bn ? "কাউন্টার" : "Counter"}
                />
              ),
            )}
          </SubList>

          <SubList title={bn ? "রুট" : "Routes"} empty={bn ? "রুট যোগ করা হয়নি।" : "No routes yet."}>
            {op.routes.map((r) =>
              editing === `r${r.id}` ? (
                <li key={r.id}>
                  <RecordForm title={bn ? "রুট সম্পাদনা" : "Edit route"} fields={routeFields} record={r} path={`${BASE}/routes/${r.id}`} method="PATCH" onDone={() => setEditing(null)} />
                </li>
              ) : (
                <SubRow
                  key={r.id}
                  title={`${bn ? r.originBn || r.origin : r.origin} → ${bn ? r.destinationBn || r.destination : r.destination}`}
                  sub={TERMINALS[r.terminal]?.[bn ? "bn" : "en"] ?? r.terminal}
                  onEdit={() => setEditing(`r${r.id}`)}
                  deletePath={`${BASE}/routes/${r.id}`}
                  deleteLabel={bn ? "রুট" : "Route"}
                />
              ),
            )}
          </SubList>
        </div>
      )}
    </li>
  );
}

function SubList({ title, empty, children }: { title: string; empty: string; children: React.ReactNode[] }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-ink-soft">{title}</p>
      {children.length === 0 ? <p className="text-sm text-ink-mute">{empty}</p> : <ul className="space-y-2">{children}</ul>}
    </div>
  );
}

function SubRow({ title, sub, onEdit, deletePath, deleteLabel }: { title: string; sub: string; onEdit: () => void; deletePath: string; deleteLabel: string }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-paper px-4 py-2.5">
      <div className="min-w-0 text-sm">
        <p className="font-semibold text-ink">{title}</p>
        <p className="tabular text-ink-mute">{sub}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-quiet" onClick={onEdit}>
          <Pencil className="h-4 w-4" aria-hidden />
          {bn ? "সম্পাদনা" : "Edit"}
        </button>
        <DeleteButton path={deletePath} label={deleteLabel} />
      </div>
    </li>
  );
}

function FaresView() {
  const { locale, formatCurrency, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const { data = [], isLoading } = useGetFareGuideQuery();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const fields: Field[] = [
    { key: "originBn", label: bn ? "কোথা থেকে (বাংলা)" : "From (Bangla)", required: true },
    { key: "origin", label: bn ? "কোথা থেকে (ইংরেজি)" : "From (English)", required: true },
    { key: "destinationBn", label: bn ? "কোথায় (বাংলা)" : "To (Bangla)", required: true },
    { key: "destination", label: bn ? "কোথায় (ইংরেজি)" : "To (English)", required: true },
    { key: "indicativeFareMin", label: bn ? "সর্বনিম্ন ভাড়া (৳)" : "Lowest fare (৳)", type: "number", required: true },
    { key: "indicativeFareMax", label: bn ? "সর্বোচ্চ ভাড়া (৳)" : "Highest fare (৳)", type: "number", required: true },
    { key: "distanceKm", label: bn ? "দূরত্ব (কিমি)" : "Distance (km)", type: "number" },
    { key: "notesBn", label: bn ? "নোট (বাংলা)" : "Note (Bangla)", type: "textarea", wide: true },
    { key: "notesEn", label: bn ? "নোট (ইংরেজি)" : "Note (English)", type: "textarea", wide: true },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-mute">{bn ? "হোম পেজে সবচেয়ে কম ভাড়ার ৫টি রুট দেখায়।" : "The home page shows the 5 cheapest routes."}</p>
        <button type="button" className="btn-primary" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden />
          {bn ? "নতুন রুটের ভাড়া" : "New fare"}
        </button>
      </div>
      {editing === "new" && <RecordForm title={bn ? "নতুন ভাড়া" : "New fare"} fields={fields} path={`${BASE}/fares`} method="POST" onDone={() => setEditing(null)} />}
      {isLoading ? (
        <LoadingRows rows={5} />
      ) : data.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="ruled overflow-hidden rounded-md border border-line">
          {data.map((f) =>
            editing === f.id ? (
              <li key={f.id} className="p-3">
                <RecordForm title={bn ? "ভাড়া সম্পাদনা" : "Edit fare"} fields={fields} record={f} path={`${BASE}/fares/${f.id}`} method="PATCH" onDone={() => setEditing(null)} />
              </li>
            ) : (
              <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 bg-paper px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <p className="font-bold text-ink">
                    {bn ? f.originBn : f.origin} → {bn ? f.destinationBn : f.destination}
                  </p>
                  <p className="tabular text-sm text-ink-mute">
                    {formatCurrency(f.indicativeFareMin)}–{formatCurrency(f.indicativeFareMax).replace("৳", "")}
                    {f.distanceKm ? ` · ${bn ? toBnDigits(f.distanceKm) + " কিমি" : f.distanceKm + " km"}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-quiet" onClick={() => setEditing(f.id)}>
                    <Pencil className="h-4 w-4" aria-hidden />
                    {bn ? "সম্পাদনা" : "Edit"}
                  </button>
                  <DeleteButton path={`${BASE}/fares/${f.id}`} label={bn ? "ভাড়া" : "Fare"} />
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}
