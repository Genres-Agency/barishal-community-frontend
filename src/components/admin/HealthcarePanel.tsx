"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { BadgeCheck, ChevronDown, ExternalLink, Pencil, Plus } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { EmptyState, LoadingRows, SearchField } from "@/components/sign";
import { SPECIALTY_ICON_NAMES } from "@/lib/specialty-icons";
import { DeleteButton, RecordForm, VERIFY_LABELS, errMsg, type Field } from "./RecordKit";
import { useAdminRecordSaveMutation as useAdminSaveMutation } from "@/redux/features/admin/adminRecordsApi";
import {
  useAdminDoctorsQuery,
  useAdminDonorsQuery,
  useAdminTestsQuery,
  useGetHospitalDesksQuery,
  useGetSpecialtiesQuery,
  type DoctorItem,
} from "@/redux/features/healthcare/healthcareApi";

type View = "doctors" | "specialties" | "tests" | "donors" | "hospital";

/** Admin: keep the doctors, chambers, test prices, donors and SBMCH desk accurate. */
export default function HealthcarePanel() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [view, setView] = useState<View>("doctors");

  const views: { id: View; label: string }[] = [
    { id: "doctors", label: bn ? "ডাক্তার ও চেম্বার" : "Doctors & chambers" },
    { id: "specialties", label: bn ? "বিভাগ" : "Specialties" },
    { id: "tests", label: bn ? "পরীক্ষার খরচ" : "Test prices" },
    { id: "donors", label: bn ? "রক্তদাতা" : "Blood donors" },
    { id: "hospital", label: bn ? "SBMCH তথ্য" : "SBMCH desk" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="segmented max-w-full overflow-x-auto" role="group" aria-label={bn ? "স্বাস্থ্য বিভাগ" : "Healthcare sections"}>
          {views.map((v) => (
            <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)} className="whitespace-nowrap">
              {v.label}
            </button>
          ))}
        </div>
        <Link href="/healthcare" className="btn-quiet" target="_blank">
          <ExternalLink className="h-4 w-4" aria-hidden />
          {bn ? "ডাক্তারের পাতা" : "Healthcare page"}
        </Link>
      </div>

      {view === "doctors" && <DoctorsView />}
      {view === "specialties" && <SpecialtiesView />}
      {view === "tests" && <TestsView />}
      {view === "donors" && <DonorsView />}
      {view === "hospital" && <HospitalView />}
    </div>
  );
}

/* ---------------------------- Doctors ---------------------------- */

function useDoctorFields(): Field[] {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const { data: specialties = [] } = useGetSpecialtiesQuery();
  return useMemo(
    () => [
      { key: "name", label: bn ? "নাম (ইংরেজি)" : "Name (English)", required: true },
      { key: "nameBn", label: bn ? "নাম (বাংলা)" : "Name (Bangla)" },
      {
        key: "specialtyId",
        label: bn ? "বিভাগ" : "Specialty",
        type: "select",
        required: true,
        options: specialties.map((s) => ({ value: String(s.id), label: bn ? s.nameBn : s.name })),
      },
      {
        key: "verificationStatus",
        label: bn ? "যাচাইয়ের অবস্থা" : "Verification",
        type: "select",
        required: true,
        options: Object.entries(VERIFY_LABELS).map(([value, l]) => ({ value, label: bn ? l.bn : l.en })),
        hint: bn ? "চেম্বারে ফোন করে তথ্য মিলিয়ে তারপর \"যাচাই করা\" দিন।" : "Call the chamber to confirm, then mark Verified.",
      },
      { key: "degrees", label: bn ? "ডিগ্রি (ইংরেজি)" : "Degrees (English)", required: true },
      { key: "degreesBn", label: bn ? "ডিগ্রি (বাংলা)" : "Degrees (Bangla)" },
      { key: "designation", label: bn ? "পদবি (ইংরেজি)" : "Designation (English)", required: true },
      { key: "designationBn", label: bn ? "পদবি (বাংলা)" : "Designation (Bangla)" },
      { key: "institution", label: bn ? "কর্মস্থল (ইংরেজি)" : "Institution (English)", required: true },
      { key: "institutionBn", label: bn ? "কর্মস্থল (বাংলা)" : "Institution (Bangla)" },
      { key: "experienceYears", label: bn ? "অভিজ্ঞতা (বছর)" : "Experience (years)", type: "number" },
      { key: "bmdcRegNumber", label: bn ? "বিএমডিসি নম্বর" : "BMDC reg. no." },
      { key: "dataSource", label: bn ? "তথ্যের উৎস" : "Source of the information", wide: true, hint: bn ? "যেমন: চেম্বারে ফোন, ১০ ডিসেম্বর" : "e.g. Phoned the chamber, 10 Dec" },
    ],
    [bn, specialties],
  );
}

function useChamberFields(): Field[] {
  const { locale } = useLocale();
  const bn = locale === "bn";
  return useMemo(
    () => [
      { key: "hospitalOrClinicName", label: bn ? "হাসপাতাল / ক্লিনিক (ইংরেজি)" : "Hospital / clinic (English)", required: true },
      { key: "hospitalOrClinicNameBn", label: bn ? "হাসপাতাল / ক্লিনিক (বাংলা)" : "Hospital / clinic (Bangla)" },
      { key: "address", label: bn ? "ঠিকানা (ইংরেজি)" : "Address (English)", required: true },
      { key: "addressBn", label: bn ? "ঠিকানা (বাংলা)" : "Address (Bangla)" },
      { key: "roomNumber", label: bn ? "রুম নম্বর" : "Room number" },
      { key: "serialPhone", label: bn ? "সিরিয়ালের নম্বর" : "Serial phone", type: "tel", required: true },
      { key: "visitingDays", label: bn ? "রোগী দেখার দিন (ইংরেজি)" : "Visiting days (English)", required: true },
      { key: "visitingDaysBn", label: bn ? "রোগী দেখার দিন (বাংলা)" : "Visiting days (Bangla)" },
      { key: "visitingHours", label: bn ? "সময় (ইংরেজি)" : "Hours (English)", required: true },
      { key: "visitingHoursBn", label: bn ? "সময় (বাংলা)" : "Hours (Bangla)" },
      { key: "newPatientFee", label: bn ? "নতুন রোগীর ফি (৳)" : "New patient fee (৳)", type: "number", required: true },
      { key: "returnPatientFee", label: bn ? "রিপোর্ট দেখানোর ফি (৳)" : "Follow-up fee (৳)", type: "number" },
      { key: "serialInstructionBn", label: bn ? "সিরিয়াল নেওয়ার নিয়ম (বাংলা)" : "How to get a serial (Bangla)", type: "textarea", wide: true },
      { key: "serialInstruction", label: bn ? "সিরিয়াল নেওয়ার নিয়ম (ইংরেজি)" : "How to get a serial (English)", type: "textarea", wide: true },
    ],
    [bn],
  );
}

function DoctorsView() {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const { data: doctors = [], isLoading } = useAdminDoctorsQuery();
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const fields = useDoctorFields();

  const list = doctors.filter((d) => {
    const s = q.trim().toLowerCase();
    return !s || [d.name, d.nameBn, d.institution, d.specialty?.name, d.specialty?.nameBn].some((x) => x?.toLowerCase().includes(s));
  });
  const toCheck = doctors.filter((d) => d.verificationStatus !== "VERIFIED").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchField id="hc-admin-search" value={q} onChange={setQ} placeholder={bn ? "নাম, হাসপাতাল বা বিভাগ" : "Name, hospital or specialty"} className="max-w-md flex-1" />
        <button type="button" className="btn-primary" onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" aria-hidden />
          {bn ? "নতুন ডাক্তার" : "New doctor"}
        </button>
      </div>
      {toCheck > 0 && (
        <p className="text-sm text-ink-soft">
          {bn
            ? `${toBnDigits(toCheck)} জন ডাক্তারের তথ্য এখনো যাচাই হয়নি। চেম্বারে ফোন করে মিলিয়ে নিন।`
            : `${toCheck} doctor${toCheck > 1 ? "s are" : " is"} not verified yet. Call the chamber to confirm.`}
        </p>
      )}
      {creating && (
        <RecordForm
          title={bn ? "নতুন ডাক্তার" : "New doctor"}
          fields={fields}
          record={{ verificationStatus: "PENDING_REVIEW" }}
          path="healthcare/admin/doctors"
          method="POST"
          onDone={() => setCreating(false)}
        />
      )}
      {isLoading ? (
        <LoadingRows rows={4} />
      ) : list.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="ruled overflow-hidden rounded-md border border-line">
          {list.map((d) => (
            <DoctorAdminRow key={d.id} doctor={d} open={open === d.id} onToggle={() => setOpen(open === d.id ? null : d.id)} fields={fields} />
          ))}
        </ul>
      )}
    </div>
  );
}

function DoctorAdminRow({ doctor: d, open, onToggle, fields }: { doctor: DoctorItem; open: boolean; onToggle: () => void; fields: Field[] }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const chamberFields = useChamberFields();
  const [editing, setEditing] = useState<"doctor" | number | "new-chamber" | null>(null);
  const [save, { isLoading: verifying }] = useAdminSaveMutation();
  const v = VERIFY_LABELS[d.verificationStatus] ?? VERIFY_LABELS.PENDING_REVIEW;
  const checked = d.lastVerifiedAt ? new Date(d.lastVerifiedAt).toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" }) : null;

  return (
    <li className="bg-paper">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-paper-wash sm:px-5">
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-ink">{bn && d.nameBn ? d.nameBn : d.name}</span>
          <span className="block text-sm text-ink-mute">
            {bn ? d.specialty?.nameBn : d.specialty?.name} · {bn ? `${toBnDigits(d.chambers.length)}টি চেম্বার` : `${d.chambers.length} chamber${d.chambers.length === 1 ? "" : "s"}`}
            {checked && (bn ? ` · যাচাই ${checked}` : ` · checked ${checked}`)}
          </span>
        </span>
        <span className={cn("shrink-0 rounded px-2 py-0.5 text-xs font-semibold", v.tone)}>{bn ? v.bn : v.en}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-ink-faint transition-transform", open && "rotate-180")} aria-hidden />
      </button>

      {open && (
        <div className="space-y-4 border-t border-line bg-paper-wash px-4 py-4 sm:px-5">
          <div className="flex flex-wrap gap-2">
            {d.verificationStatus !== "VERIFIED" && (
              <button
                type="button"
                className="btn-primary"
                disabled={verifying}
                onClick={async () => {
                  try {
                    await save({ path: `healthcare/admin/doctors/${d.id}`, method: "PATCH", body: { verificationStatus: "VERIFIED" } }).unwrap();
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
            <button type="button" className="btn-quiet" onClick={() => setEditing("doctor")}>
              <Pencil className="h-4 w-4" aria-hidden />
              {bn ? "ডাক্তারের তথ্য" : "Edit doctor"}
            </button>
            <button type="button" className="btn-quiet" onClick={() => setEditing("new-chamber")}>
              <Plus className="h-4 w-4" aria-hidden />
              {bn ? "চেম্বার যোগ" : "Add chamber"}
            </button>
            <DeleteButton path={`healthcare/admin/doctors/${d.id}`} label={bn ? "ডাক্তার" : "Doctor"} />
          </div>

          {editing === "doctor" && (
            <RecordForm title={bn ? "ডাক্তারের তথ্য" : "Doctor"} fields={fields} record={d} path={`healthcare/admin/doctors/${d.id}`} method="PATCH" onDone={() => setEditing(null)} />
          )}
          {editing === "new-chamber" && (
            <RecordForm title={bn ? "নতুন চেম্বার" : "New chamber"} fields={chamberFields} path={`healthcare/admin/doctors/${d.id}/chambers`} method="POST" onDone={() => setEditing(null)} />
          )}

          {d.chambers.length === 0 ? (
            <p className="text-sm text-ink-mute">{bn ? "কোনো চেম্বার যোগ করা হয়নি।" : "No chambers yet."}</p>
          ) : (
            <ul className="space-y-3">
              {d.chambers.map((c) =>
                editing === c.id ? (
                  <li key={c.id}>
                    <RecordForm title={bn ? "চেম্বার সম্পাদনা" : "Edit chamber"} fields={chamberFields} record={c} path={`healthcare/admin/chambers/${c.id}`} method="PATCH" onDone={() => setEditing(null)} />
                  </li>
                ) : (
                  <li key={c.id} className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-line bg-paper px-4 py-3">
                    <div className="min-w-0 text-sm">
                      <p className="font-semibold text-ink">{bn && c.hospitalOrClinicNameBn ? c.hospitalOrClinicNameBn : c.hospitalOrClinicName}</p>
                      <p className="text-ink-soft">
                        {bn && c.visitingDaysBn ? c.visitingDaysBn : c.visitingDays} · {bn && c.visitingHoursBn ? c.visitingHoursBn : c.visitingHours}
                      </p>
                      <p className="tabular text-ink-mute">
                        {c.serialPhone} · ৳{c.newPatientFee}
                        {c.returnPatientFee ? ` / ৳${c.returnPatientFee}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className="btn-quiet" onClick={() => setEditing(c.id)}>
                        <Pencil className="h-4 w-4" aria-hidden />
                        {bn ? "সম্পাদনা" : "Edit"}
                      </button>
                      <DeleteButton path={`healthcare/admin/chambers/${c.id}`} label={bn ? "চেম্বার" : "Chamber"} />
                    </div>
                  </li>
                ),
              )}
            </ul>
          )}
        </div>
      )}
    </li>
  );
}

/* --------------------------- Specialties --------------------------- */

function SpecialtiesView() {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const { data = [], isLoading } = useGetSpecialtiesQuery();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const fields: Field[] = [
    { key: "nameBn", label: bn ? "নাম (বাংলা)" : "Name (Bangla)", required: true, hint: bn ? "সহজ নাম বন্ধনীতে দিন, যেমন: কার্ডিওলজি (হৃদরোগ বিশেষজ্ঞ)" : "Put the plain name in brackets, e.g. Cardiology (Heart)" },
    { key: "name", label: bn ? "নাম (ইংরেজি)" : "Name (English)", required: true },
    { key: "slug", label: bn ? "স্লাগ (লিংকের জন্য)" : "Slug (for links)", required: true, hint: "e.g. cardiology" },
    {
      key: "icon",
      label: bn ? "আইকন" : "Icon",
      type: "select",
      options: SPECIALTY_ICON_NAMES.map((i) => ({ value: i, label: i })),
    },
    { key: "description", label: bn ? "কী কী দেখেন (ইংরেজি)" : "What they treat (English)", type: "textarea", wide: true },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" className="btn-primary" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden />
          {bn ? "নতুন বিভাগ" : "New specialty"}
        </button>
      </div>
      {editing === "new" && <RecordForm title={bn ? "নতুন বিভাগ" : "New specialty"} fields={fields} path="healthcare/admin/specialties" method="POST" onDone={() => setEditing(null)} />}
      {isLoading ? (
        <LoadingRows rows={4} />
      ) : (
        <ul className="ruled overflow-hidden rounded-md border border-line">
          {data.map((s) =>
            editing === s.id ? (
              <li key={s.id} className="p-3">
                <RecordForm title={bn ? "বিভাগ সম্পাদনা" : "Edit specialty"} fields={fields} record={s} path={`healthcare/admin/specialties/${s.id}`} method="PATCH" onDone={() => setEditing(null)} />
              </li>
            ) : (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 bg-paper px-4 py-3 sm:px-5">
                <div>
                  <p className="font-bold text-ink">{bn ? s.nameBn : s.name}</p>
                  <p className="text-sm text-ink-mute">
                    {bn ? `${toBnDigits(s.doctorCount)} জন ডাক্তার` : `${s.doctorCount} doctors`} · {s.slug}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-quiet" onClick={() => setEditing(s.id)}>
                    <Pencil className="h-4 w-4" aria-hidden />
                    {bn ? "সম্পাদনা" : "Edit"}
                  </button>
                  {s.doctorCount === 0 && <DeleteButton path={`healthcare/admin/specialties/${s.id}`} label={bn ? "বিভাগ" : "Specialty"} />}
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}

/* --------------------------- Test prices --------------------------- */

const TEST_CATEGORIES = ["PATHOLOGY", "BIOCHEMISTRY", "IMAGING", "CARDIOLOGY"];

function TestsView() {
  const { locale, formatCurrency } = useLocale();
  const bn = locale === "bn";
  const { data = [], isLoading } = useAdminTestsQuery();
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const fields: Field[] = [
    { key: "testNameBn", label: bn ? "পরীক্ষার নাম (বাংলা)" : "Test name (Bangla)", required: true },
    { key: "testName", label: bn ? "পরীক্ষার নাম (ইংরেজি)" : "Test name (English)", required: true },
    { key: "category", label: bn ? "ধরন" : "Category", type: "select", required: true, options: TEST_CATEGORIES.map((c) => ({ value: c, label: c })) },
    { key: "turnaroundHours", label: bn ? "রিপোর্ট কত ঘণ্টায়" : "Report in (hours)", type: "number" },
    { key: "indicativeFeeMin", label: bn ? "সর্বনিম্ন খরচ (৳)" : "Lowest price (৳)", type: "number", required: true },
    { key: "indicativeFeeMax", label: bn ? "সর্বোচ্চ খরচ (৳)" : "Highest price (৳)", type: "number", required: true },
    { key: "preparationBn", label: bn ? "প্রস্তুতি (বাংলা)" : "Preparation (Bangla)", type: "textarea", wide: true },
    { key: "preparationEn", label: bn ? "প্রস্তুতি (ইংরেজি)" : "Preparation (English)", type: "textarea", wide: true },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" className="btn-primary" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" aria-hidden />
          {bn ? "নতুন পরীক্ষা" : "New test"}
        </button>
      </div>
      {editing === "new" && (
        <RecordForm title={bn ? "নতুন পরীক্ষা" : "New test"} fields={fields} record={{ category: "PATHOLOGY" }} path="healthcare/admin/diagnostic-tests" method="POST" onDone={() => setEditing(null)} />
      )}
      {isLoading ? (
        <LoadingRows rows={5} />
      ) : (
        <ul className="ruled overflow-hidden rounded-md border border-line">
          {data.map((t) =>
            editing === t.id ? (
              <li key={t.id} className="p-3">
                <RecordForm title={bn ? "পরীক্ষা সম্পাদনা" : "Edit test"} fields={fields} record={t} path={`healthcare/admin/diagnostic-tests/${t.id}`} method="PATCH" onDone={() => setEditing(null)} />
              </li>
            ) : (
              <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 bg-paper px-4 py-3 sm:px-5">
                <div className="min-w-0">
                  <p className="font-bold text-ink">{bn ? t.testNameBn : t.testName}</p>
                  <p className="tabular text-sm text-ink-mute">
                    {t.category} · {formatCurrency(t.indicativeFeeMin)}–{formatCurrency(t.indicativeFeeMax).replace("৳", "")}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="btn-quiet" onClick={() => setEditing(t.id)}>
                    <Pencil className="h-4 w-4" aria-hidden />
                    {bn ? "সম্পাদনা" : "Edit"}
                  </button>
                  <DeleteButton path={`healthcare/admin/diagnostic-tests/${t.id}`} label={bn ? "পরীক্ষা" : "Test"} />
                </div>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}

/* --------------------------- Blood donors --------------------------- */

function DonorsView() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const { data = [], isLoading } = useAdminDonorsQuery();
  const [editing, setEditing] = useState<number | null>(null);
  const [save] = useAdminSaveMutation();
  const fields: Field[] = [
    { key: "name", label: bn ? "নাম" : "Name", required: true },
    { key: "bloodGroup", label: bn ? "রক্তের গ্রুপ" : "Blood group", type: "select", required: true, options: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => ({ value: g, label: g })) },
    { key: "phone", label: bn ? "ফোন" : "Phone", type: "tel", required: true },
    { key: "area", label: bn ? "এলাকা (ইংরেজি)" : "Area (English)", required: true },
    { key: "areaBn", label: bn ? "এলাকা (বাংলা)" : "Area (Bangla)" },
    { key: "isAvailable", label: bn ? "এখন রক্ত দিতে পারবেন" : "Available to donate now", type: "checkbox" },
    { key: "consentToPublish", label: bn ? "তালিকায় দেখানো হবে" : "Show on the public list", type: "checkbox" },
  ];

  const toggle = async (id: number, body: Record<string, unknown>) => {
    try {
      await save({ path: `healthcare/admin/blood-donors/${id}`, method: "PATCH", body }).unwrap();
    } catch (e) {
      toast.error(errMsg(e, bn ? "হয়নি" : "Failed"));
    }
  };

  if (isLoading) return <LoadingRows rows={5} />;
  if (data.length === 0) return <EmptyState message={bn ? "কোনো রক্তদাতা নেই।" : "No donors yet."} />;
  return (
    <ul className="ruled overflow-hidden rounded-md border border-line">
      {data.map((d) =>
        editing === d.id ? (
          <li key={d.id} className="p-3">
            <RecordForm title={bn ? "রক্তদাতা সম্পাদনা" : "Edit donor"} fields={fields} record={d} path={`healthcare/admin/blood-donors/${d.id}`} method="PATCH" onDone={() => setEditing(null)} />
          </li>
        ) : (
          <li key={d.id} className={cn("flex flex-wrap items-center gap-3 bg-paper px-4 py-3 sm:px-5", !d.consentToPublish && "opacity-70")}>
            <span className="lettering tabular flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-lal-50 text-lg text-lal-700">{d.bloodGroup}</span>
            <div className="min-w-0 flex-[1_1_16rem]">
              <p className="font-bold text-ink">
                {d.name}
                {!d.consentToPublish && <span className="ml-2 text-xs font-semibold text-ink-mute">{bn ? "লুকানো" : "Hidden"}</span>}
              </p>
              <p className="tabular text-sm text-ink-mute">
                {d.phone} · {bn && d.areaBn ? d.areaBn : d.area}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-quiet" onClick={() => toggle(d.id, { consentToPublish: !d.consentToPublish })}>
                {d.consentToPublish ? (bn ? "লুকান" : "Hide") : bn ? "দেখান" : "Show"}
              </button>
              <button type="button" className="btn-quiet" onClick={() => setEditing(d.id)}>
                <Pencil className="h-4 w-4" aria-hidden />
                {bn ? "সম্পাদনা" : "Edit"}
              </button>
              <DeleteButton path={`healthcare/admin/blood-donors/${d.id}`} label={bn ? "রক্তদাতা" : "Donor"} />
            </div>
          </li>
        ),
      )}
    </ul>
  );
}

/* --------------------------- SBMCH desk --------------------------- */

function HospitalView() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const { data = [], isLoading } = useGetHospitalDesksQuery();
  const [editing, setEditing] = useState(false);
  const desk = data[0];
  const fields: Field[] = [
    { key: "nameBn", label: bn ? "নাম (বাংলা)" : "Name (Bangla)", required: true },
    { key: "name", label: bn ? "নাম (ইংরেজি)" : "Name (English)", required: true },
    { key: "addressBn", label: bn ? "ঠিকানা (বাংলা)" : "Address (Bangla)", required: true },
    { key: "address", label: bn ? "ঠিকানা (ইংরেজি)" : "Address (English)", required: true },
    { key: "emergencyPhone", label: bn ? "জরুরি বিভাগের নম্বর" : "Emergency phone", type: "tel", required: true },
    { key: "bloodBankPhone", label: bn ? "ব্লাড ব্যাংকের নম্বর" : "Blood bank phone", type: "tel" },
    { key: "ambulanceDeskPhone", label: bn ? "অ্যাম্বুলেন্স ডেস্কের নম্বর" : "Ambulance desk phone", type: "tel" },
    { key: "outdoorTicketFee", label: bn ? "আউটডোর টিকেটের দাম (৳)" : "Outdoor ticket fee (৳)", type: "number" },
    { key: "outdoorTicketHoursBn", label: bn ? "আউটডোরের সময় (বাংলা)" : "Outdoor hours (Bangla)", required: true },
    { key: "outdoorTicketHoursEn", label: bn ? "আউটডোরের সময় (ইংরেজি)" : "Outdoor hours (English)", required: true },
  ];

  if (isLoading) return <LoadingRows rows={3} />;
  if (!desk) return <EmptyState />;
  if (editing) {
    return <RecordForm title={bn ? "SBMCH তথ্য" : "SBMCH desk"} fields={fields} record={desk} path={`healthcare/admin/hospital-desks/${desk.id}`} method="PATCH" onDone={() => setEditing(false)} />;
  }
  return (
    <div className="rounded-md border border-line bg-paper p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="lettering-semi text-xl text-ink">{bn ? desk.nameBn : desk.name}</p>
          <p className="text-sm text-ink-mute">{bn ? desk.addressBn : desk.address}</p>
        </div>
        <button type="button" className="btn-quiet" onClick={() => setEditing(true)}>
          <Pencil className="h-4 w-4" aria-hidden />
          {bn ? "সম্পাদনা" : "Edit"}
        </button>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        {[
          [bn ? "জরুরি বিভাগ" : "Emergency", desk.emergencyPhone],
          [bn ? "ব্লাড ব্যাংক" : "Blood bank", desk.bloodBankPhone],
          [bn ? "অ্যাম্বুলেন্স" : "Ambulance", desk.ambulanceDeskPhone],
        ].map(([k, val]) => (
          <div key={k}>
            <dt className="text-ink-mute">{k}</dt>
            <dd className="tabular font-semibold text-ink">{val || "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
