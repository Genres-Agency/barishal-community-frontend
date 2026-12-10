"use client";

import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import { Trash2, X } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useAdminRecordDeleteMutation, useAdminRecordSaveMutation } from "@/redux/features/admin/adminRecordsApi";

/*
 * Shared admin editing kit for the directory sections (healthcare, transit, services):
 * one form driven by a field list, a two-tap delete, and the verification labels.
 * Paths are API paths after /api, e.g. "transit/admin/operators/3".
 */

export const errMsg = (e: any, fallback: string) => {
  const m = e?.data?.message;
  return Array.isArray(m) ? m[0] : m || fallback;
};

/* ------------------------------------------------------------------ */
/* One form for every record type, driven by a field list.             */
/* ------------------------------------------------------------------ */

export type Field = {
  key: string;
  label: string;
  type?: "text" | "number" | "tel" | "textarea" | "select" | "checkbox";
  required?: boolean;
  options?: { value: string; label: string }[];
  wide?: boolean;
  hint?: string;
};

type Values = Record<string, string | boolean>;

function toValues(fields: Field[], record?: Record<string, any>): Values {
  const v: Values = {};
  for (const f of fields) {
    const raw = record?.[f.key];
    v[f.key] = f.type === "checkbox" ? Boolean(raw) : raw == null ? "" : String(raw);
  }
  return v;
}

/** Build the request body. When editing, send only what changed, so old records with gaps still save. */
function toBody(fields: Field[], values: Values, initial?: Values): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const f of fields) {
    const v = values[f.key];
    if (initial && v === initial[f.key]) continue;
    if (f.type === "checkbox") body[f.key] = v;
    else if (f.type === "number" || f.key.endsWith("Id")) {
      if (v === "") {
        if (initial) body[f.key] = "";
      } else body[f.key] = Number(v);
    } else if (v !== "" || initial) body[f.key] = String(v).trim();
  }
  return body;
}

export function RecordForm({
  title,
  fields,
  record,
  path,
  method,
  onDone,
}: {
  title: string;
  fields: Field[];
  record?: Record<string, any>;
  path: string;
  method: "POST" | "PATCH";
  onDone: () => void;
}) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const initial = useMemo(() => (record ? toValues(fields, record) : undefined), [fields, record]);
  const [values, setValues] = useState<Values>(() => toValues(fields, record));
  const [save, { isLoading }] = useAdminRecordSaveMutation();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = toBody(fields, values, initial);
    if (Object.keys(body).length === 0) return onDone();
    try {
      await save({ path, method, body }).unwrap();
      toast.success(bn ? "সংরক্ষণ হয়েছে" : "Saved");
      onDone();
    } catch (err) {
      toast.error(errMsg(err, bn ? "সংরক্ষণ হয়নি" : "Could not save"));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-md border border-line-strong bg-paper p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="lettering-semi text-xl text-ink">{title}</p>
        <button type="button" className="btn-quiet" onClick={onDone} aria-label={bn ? "বন্ধ করুন" : "Close"}>
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          const common = {
            id: `hc-${path.replace(/\W+/g, "-")}-${f.key}`,
            required: f.required,
          };
          const set = (v: string | boolean) => setValues((s) => ({ ...s, [f.key]: v }));
          if (f.type === "checkbox") {
            return (
              <label key={f.key} className="flex items-center gap-2 text-sm font-semibold text-ink">
                <input {...common} type="checkbox" className="h-5 w-5 accent-brand" checked={Boolean(values[f.key])} onChange={(e) => set(e.target.checked)} />
                {f.label}
              </label>
            );
          }
          const v = String(values[f.key] ?? "");
          return (
            <label key={f.key} htmlFor={common.id} className={cn("block", f.wide && "sm:col-span-2")}>
              <span className="mb-1 block text-sm font-semibold text-ink">
                {f.label}
                {f.required && <span className="text-lal"> *</span>}
              </span>
              {f.type === "select" ? (
                <select {...common} className="field" value={v} onChange={(e) => set(e.target.value)}>
                  <option value="" disabled={f.required}>{f.required ? (bn ? "বেছে নিন" : "Choose") : "—"}</option>
                  {f.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : f.type === "textarea" ? (
                <textarea {...common} className="field" rows={3} value={v} onChange={(e) => set(e.target.value)} />
              ) : (
                <input
                  {...common}
                  className={cn("field", (f.type === "number" || f.type === "tel") && "tabular")}
                  type={f.type ?? "text"}
                  min={f.type === "number" ? 0 : undefined}
                  step={f.type === "number" ? "any" : undefined}
                  value={v}
                  onChange={(e) => set(e.target.value)}
                />
              )}
              {f.hint && <span className="mt-1 block text-xs text-ink-mute">{f.hint}</span>}
            </label>
          );
        })}
      </div>
      <div className="border-t border-line pt-4">
        <button type="submit" className="btn-primary" disabled={isLoading}>
          {bn ? "সংরক্ষণ" : "Save"}
        </button>
      </div>
    </form>
  );
}

/** Delete with a second tap instead of a browser dialog. */
export function DeleteButton({ path, label, onDeleted }: { path: string; label: string; onDeleted?: () => void }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [armed, setArmed] = useState(false);
  const [remove, { isLoading }] = useAdminRecordDeleteMutation();
  if (!armed) {
    return (
      <button type="button" className="btn-quiet text-lal-700" onClick={() => setArmed(true)}>
        <Trash2 className="h-4 w-4" aria-hidden />
        {bn ? "মুছুন" : "Delete"}
      </button>
    );
  }
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        className="btn bg-lal text-white hover:bg-lal-700"
        disabled={isLoading}
        onClick={async () => {
          try {
            await remove(path).unwrap();
            toast.success(bn ? `${label} মুছে ফেলা হয়েছে` : `${label} deleted`);
            onDeleted?.();
          } catch (e) {
            toast.error(errMsg(e, bn ? "মোছা যায়নি" : "Could not delete"));
            setArmed(false);
          }
        }}
      >
        {bn ? "নিশ্চিত, মুছুন" : "Yes, delete"}
      </button>
      <button type="button" className="btn-quiet" onClick={() => setArmed(false)}>
        {bn ? "থাক" : "Keep"}
      </button>
    </span>
  );
}

/* ------------------------------------------------------------------ */

export const VERIFY_LABELS: Record<string, { bn: string; en: string; tone: string }> = {
  VERIFIED: { bn: "যাচাই করা", en: "Verified", tone: "bg-brand-50 text-brand-700" },
  PENDING_REVIEW: { bn: "যাচাই বাকি", en: "To check", tone: "bg-marigold-50 text-marigold-900" },
  UNVERIFIED_DEMO: { bn: "নমুনা তথ্য", en: "Sample data", tone: "bg-paper-wash text-ink-mute" },
  REJECTED: { bn: "বাতিল", en: "Rejected", tone: "bg-lal-50 text-lal-700" },
};

/** The small coloured label for a record verification state. */
export function VerifyBadge({ status }: { status: string }) {
  const { locale } = useLocale();
  const v = VERIFY_LABELS[status] ?? VERIFY_LABELS.PENDING_REVIEW;
  return <span className={cn("shrink-0 rounded px-2 py-0.5 text-xs font-semibold", v.tone)}>{locale === "bn" ? v.bn : v.en}</span>;
}

/** Verification options for a select field. */
export const verifyOptions = (bn: boolean) => Object.entries(VERIFY_LABELS).map(([value, l]) => ({ value, label: bn ? l.bn : l.en }));
