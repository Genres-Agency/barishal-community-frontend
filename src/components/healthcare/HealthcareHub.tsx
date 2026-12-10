"use client";

import React, { useState } from "react";
import { useLocale } from "@/lib/i18n";
import {
  useGetSpecialtiesQuery,
  useGetDoctorsQuery,
  useGetHospitalDesksQuery,
  useGetDiagnosticTestsQuery,
  useGetBloodDonorsQuery,
  DoctorItem,
} from "@/redux/features/healthcare/healthcareApi";
import {
  Ambulance,
  CalendarCheck,
  CalendarDays,
  Clock3,
  Droplet,
  FileSearch,
  FlaskConical,
  Hospital,
  MapPin,
  Pill,
  Plus,
  Stethoscope,
  Ticket,
  DoorOpen,
} from "lucide-react";
import SponsoredSlot from "@/components/sponsored/SponsoredSlot";
import AppointmentModal from "./AppointmentModal";
import SerialTrackerModal from "./SerialTrackerModal";
import BloodDonorModal from "./BloodDonorModal";
import {
  Callout,
  CallButton,
  EmptyState,
  LoadingRows,
  PageBoard,
  SearchField,
  TabStrip,
  VerifyTag,
  useUrlTab,
} from "@/components/sign";

const TABS = ["doctors", "sbmch", "diagnostics", "blood"] as const;
type Tab = (typeof TABS)[number];

const BLOOD_GROUPS = ["ALL", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] as const;

export default function HealthcareHub({
  initialTab = "doctors",
  initialSpecialty,
}: {
  initialTab?: string;
  initialSpecialty?: number | null;
}) {
  const { t, locale, toBnDigits, formatCurrency } = useLocale();
  const bn = locale === "bn";
  const [activeTab, setActiveTab] = useUrlTab<Tab>(initialTab as Tab, TABS);

  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<number | null>(initialSpecialty ?? null);
  const [doctorSearch, setDoctorSearch] = useState("");
  const [selectedTestCategory, setSelectedTestCategory] = useState("ALL");
  const [selectedBloodGroup, setSelectedBloodGroup] = useState("ALL");

  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState<DoctorItem | null>(null);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isDonorModalOpen, setIsDonorModalOpen] = useState(false);

  const { data: specialties = [] } = useGetSpecialtiesQuery();
  const { data: doctors = [], isLoading: isDocsLoading } = useGetDoctorsQuery({
    specialtyId: selectedSpecialtyId || undefined,
    search: doctorSearch.trim() || undefined,
  });
  const { data: hospitalDesks = [] } = useGetHospitalDesksQuery();
  const { data: diagnosticTests = [], isLoading: isTestsLoading } = useGetDiagnosticTestsQuery({ category: selectedTestCategory });
  const { data: bloodDonors = [], isLoading: isDonorsLoading } = useGetBloodDonorsQuery({ bloodGroup: selectedBloodGroup });

  const sbmch = hospitalDesks[0];
  const emergencyPhone = sbmch?.emergencyPhone || t.emergency.sbmchPhone;

  const tabs = [
    { id: "doctors" as const, label: bn ? "ডাক্তার ও চেম্বার" : "Doctors", icon: Stethoscope, count: doctors.length },
    { id: "sbmch" as const, label: bn ? "SBMCH হাসপাতাল" : "SBMCH hospital", icon: Hospital },
    { id: "diagnostics" as const, label: bn ? "পরীক্ষার খরচ" : "Test prices", icon: FlaskConical },
    { id: "blood" as const, label: bn ? "রক্তদাতা" : "Blood donors", icon: Droplet },
  ];

  const testCats = [
    ["ALL", t.common.all],
    ["PATHOLOGY", bn ? "প্যাথলজি" : "Pathology"],
    ["BIOCHEMISTRY", bn ? "বায়োকেমিস্ট্রি" : "Biochemistry"],
    ["IMAGING", bn ? "এক্স-রে ও ইমেজিং" : "Imaging & X-ray"],
    ["CARDIOLOGY", bn ? "ইসিজি ও কার্ডিওলজি" : "Cardiology"],
  ] as const;

  return (
    <div className="space-y-6">
      <PageBoard
        icon={Stethoscope}
        title={t.healthcare.title}
        subtitle={t.healthcare.subtitle}
        actions={
          <>
            <button
              id="btn-open-serial-tracker"
              onClick={() => setIsTrackerOpen(true)}
              className="btn bg-white text-brand hover:bg-brand-50"
            >
              <FileSearch className="h-4 w-4" aria-hidden />
              {t.healthcare.trackSerial}
            </button>
            <button
              id="btn-open-blood-donor-modal"
              onClick={() => setIsDonorModalOpen(true)}
              className="btn border border-white/50 text-white hover:bg-white/10"
            >
              <Droplet className="h-4 w-4" aria-hidden />
              {t.healthcare.registerAsDonor}
            </button>
          </>
        }
      />

      <TabStrip label={t.healthcare.title} tabs={tabs} active={activeTab} onChange={setActiveTab} />

      {/* -------------------- DOCTORS -------------------- */}
      {activeTab === "doctors" && (
        <section className="space-y-4" aria-labelledby="tab-doctors">
          <SearchField
            id="input-search-doctors"
            value={doctorSearch}
            onChange={setDoctorSearch}
            placeholder={t.healthcare.searchDoctorPlaceholder}
            className="max-w-xl"
          />
          <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t.healthcare.specialties}>
            <button id="spec-pill-all" type="button" className="chip" aria-pressed={selectedSpecialtyId === null} onClick={() => setSelectedSpecialtyId(null)}>
              {t.healthcare.allSpecialties}
            </button>
            {specialties.map((spec) => (
              <button
                key={spec.id}
                id={`spec-pill-${spec.slug}`}
                type="button"
                className="chip"
                aria-pressed={selectedSpecialtyId === spec.id}
                onClick={() => setSelectedSpecialtyId(spec.id)}
              >
                {bn ? spec.nameBn : spec.name}
                {spec.doctorCount > 0 && <span className="tabular opacity-60">{toBnDigits(spec.doctorCount)}</span>}
              </button>
            ))}
          </div>

          <SponsoredSlot placement="DOCTORS" scope={specialties.find((s) => s.id === selectedSpecialtyId)?.slug} pitch />

          {isDocsLoading ? (
            <LoadingRows rows={4} />
          ) : doctors.length === 0 ? (
            <EmptyState
              action={
                (doctorSearch || selectedSpecialtyId) && (
                  <button
                    className="btn-quiet"
                    onClick={() => {
                      setDoctorSearch("");
                      setSelectedSpecialtyId(null);
                    }}
                  >
                    {t.common.reset}
                  </button>
                )
              }
            />
          ) : (
            <ul className="ruled overflow-hidden rounded-md border border-line">
              {doctors.map((doc) => {
                const ch = doc.chambers[0];
                const name = bn && doc.nameBn ? doc.nameBn : doc.name;
                return (
                  <li key={doc.id} className="grid gap-4 px-4 py-5 sm:px-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:gap-6">
                    <div className="flex gap-3.5">
                      <span
                        aria-hidden
                        className="lettering flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-brand-50 text-2xl text-brand"
                      >
                        {name.replace(/^(ডাঃ|ডা\.|Dr\.?|Prof\.?|প্রফেসর|অধ্যাপক)\s*/i, "").charAt(0)}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold leading-snug text-ink">{name}</h3>
                        <p className="text-sm font-semibold text-brand">{bn && doc.degreesBn ? doc.degreesBn : doc.degrees}</p>
                        <p className="text-sm text-ink-soft">{bn && doc.designationBn ? doc.designationBn : doc.designation}</p>
                        <p className="text-sm text-ink-mute">{bn && doc.institutionBn ? doc.institutionBn : doc.institution}</p>
                        <VerifyTag status={doc.verificationStatus} className="mt-1" />
                      </div>
                    </div>

                    {ch ? (
                      <dl className="space-y-1.5 text-sm">
                        <div className="flex gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" aria-hidden />
                          <dt className="sr-only">{t.healthcare.chamberLocation}</dt>
                          <dd className="font-semibold text-ink">
                            {bn && ch.hospitalOrClinicNameBn ? ch.hospitalOrClinicNameBn : ch.hospitalOrClinicName}
                            {ch.roomNumber && <span className="font-normal text-ink-mute"> · {ch.roomNumber}</span>}
                          </dd>
                        </div>
                        <div className="flex gap-2">
                          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" aria-hidden />
                          <dt className="sr-only">{t.healthcare.visitingDays}</dt>
                          <dd className="text-ink-soft">{bn && ch.visitingDaysBn ? ch.visitingDaysBn : ch.visitingDays}</dd>
                        </div>
                        <div className="flex gap-2">
                          <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" aria-hidden />
                          <dt className="sr-only">{t.healthcare.visitingHours}</dt>
                          <dd className="text-ink-soft">{bn && ch.visitingHoursBn ? ch.visitingHoursBn : ch.visitingHours}</dd>
                        </div>
                        <div className="flex flex-wrap gap-x-4 pt-1">
                          <div>
                            <dt className="inline text-ink-mute">{bn ? "নতুন রোগী" : "New patient"} </dt>
                            <dd className="tabular inline font-bold text-ink">{formatCurrency(ch.newPatientFee)}</dd>
                          </div>
                          {ch.returnPatientFee ? (
                            <div>
                              <dt className="inline text-ink-mute">{bn ? "রিপোর্ট দেখানো" : "Follow-up"} </dt>
                              <dd className="tabular inline font-bold text-ink">{formatCurrency(ch.returnPatientFee)}</dd>
                            </div>
                          ) : null}
                        </div>
                      </dl>
                    ) : (
                      <p className="text-sm text-ink-mute">{bn ? "চেম্বারের তথ্য নেই" : "No chamber listed"}</p>
                    )}

                    <div className="flex flex-row gap-2 md:w-44 md:flex-col">
                      <button
                        id={`btn-book-serial-${doc.id}`}
                        onClick={() => setSelectedDoctorForBooking(doc)}
                        className="btn-primary flex-1 md:flex-none"
                      >
                        <CalendarCheck className="h-4 w-4" aria-hidden />
                        {bn ? "সিরিয়াল নিন" : "Book serial"}
                      </button>
                      {ch?.serialPhone && (
                        <CallButton id={`call-doc-${doc.id}`} phone={ch.serialPhone} variant="quiet" className="flex-1 md:flex-none" />
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {/* -------------------- SBMCH -------------------- */}
      {activeTab === "sbmch" && (
        <section className="space-y-6" aria-labelledby="tab-sbmch">
          <div className="board-lal flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="max-w-2xl">
              <p className="mb-1 inline-flex items-center gap-1.5 text-sm font-semibold text-white/90">
                <span className="h-2 w-2 rounded-full bg-white" aria-hidden />
                {t.healthcare.emergencyCasualty}
              </p>
              <h2 className="lettering text-3xl sm:text-4xl">
                {bn ? "SBMCH জরুরি বিভাগ" : "SBMCH Emergency"}
              </h2>
              <p className="mt-1 text-white/90">
                {bn
                  ? "বান্দ রোড, বরিশাল। দুর্ঘটনা, বিষক্রিয়া, স্ট্রোক ও গুরুতর অসুস্থতায় ২৪ ঘণ্টা সেবা।"
                  : "Band Road, Barishal. 24-hour care for accidents, poisoning, stroke and acute illness."}
              </p>
            </div>
            <a id="btn-call-sbmch-emergency" href={`tel:${emergencyPhone}`} className="btn shrink-0 bg-white text-lal hover:bg-lal-50">
              <Hospital className="h-4 w-4" aria-hidden />
              <span>{bn ? "জরুরি বিভাগে কল" : "Call emergency"}</span>
              <span className="tabular font-normal">{toBnDigits(emergencyPhone)}</span>
            </a>
          </div>

          <ul className="ruled overflow-hidden rounded-md border border-line md:grid md:grid-cols-3 md:gap-px md:bg-line md:[&>*+*]:border-t-0">
            <li className="flex flex-col gap-2 bg-paper p-5">
              <Droplet className="h-6 w-6 text-lal" aria-hidden />
              <h3 className="lettering-semi text-xl text-ink">{t.healthcare.bloodBank}</h3>
              <p className="text-sm text-ink-mute">{bn ? "SBMCH ২য় তলা" : "SBMCH 2nd floor"}</p>
              {sbmch?.bloodBankPhone && <CallButton phone={sbmch.bloodBankPhone} showNumber variant="quiet" className="mt-auto self-start" />}
            </li>
            <li className="flex flex-col gap-2 bg-paper p-5">
              <Ambulance className="h-6 w-6 text-lal" aria-hidden />
              <h3 className="lettering-semi text-xl text-ink">{t.healthcare.ambulanceDesk}</h3>
              <p className="text-sm text-ink-mute">{bn ? "হাসপাতাল প্রধান গেটের পাশে" : "Beside the main gate"}</p>
              {sbmch?.ambulanceDeskPhone && <CallButton phone={sbmch.ambulanceDeskPhone} showNumber variant="quiet" className="mt-auto self-start" />}
            </li>
            <li className="flex flex-col gap-2 bg-paper p-5">
              <Ticket className="h-6 w-6 text-brand" aria-hidden />
              <h3 className="lettering-semi text-xl text-ink">{t.healthcare.outdoorTicketGuide}</h3>
              <p className="font-semibold text-ink">{t.healthcare.outdoorFee}</p>
              <p className="text-sm text-ink-mute">{bn ? sbmch?.outdoorTicketHoursBn || t.healthcare.outdoorHours : sbmch?.outdoorTicketHoursEn || "8:30 AM – 1:30 PM (Sat–Thu)"}</p>
            </li>
          </ul>

          <div>
            <h2 className="lettering-semi text-2xl text-ink">
              {bn ? "আউটডোরে ডাক্তার দেখানোর নিয়ম" : "How to see a doctor at the outdoor"}
            </h2>
            <p className="mb-4 text-sm text-ink-mute">
              {bn ? "দালাল ছাড়াই সরকারি সেবা নিন: তিনটি ধাপ।" : "Use the public service without middlemen, in three steps."}
            </p>
            <ol className="grid gap-4 md:grid-cols-3">
              {[
                {
                  icon: Ticket,
                  title: bn ? "টিকেট কাটুন" : "Buy a ticket",
                  body: bn
                    ? "সকাল ৮:৩০ থেকে নিচতলার আউটডোর কাউন্টারে ১০ টাকার টিকেট নিন। নারী ও পুরুষের লাইন আলাদা।"
                    : "From 8:30 AM, buy the ৳10 outdoor ticket at the ground-floor counter. Separate queues for women and men.",
                },
                {
                  icon: DoorOpen,
                  title: bn ? "নির্দিষ্ট রুমে যান" : "Go to the right room",
                  body: bn
                    ? "সমস্যা অনুযায়ী মেডিসিন, শিশু, সার্জারি বা গাইনী বিভাগের রুমে টিকেট জমা দিন।"
                    : "Hand the ticket in at Medicine, Paediatrics, Surgery or Gynaecology, depending on the problem.",
                },
                {
                  icon: Pill,
                  title: bn ? "বিনামূল্যে ওষুধ নিন" : "Collect free medicine",
                  body: bn
                    ? "প্রেসক্রিপশন নিয়ে হাসপাতালের ডিসপেনসারি থেকে মজুদ থাকা সরকারি ওষুধ বিনামূল্যে নিন।"
                    : "Take the prescription to the hospital dispensary for free government medicine, when in stock.",
                },
              ].map((step, i) => (
                <li key={i} className="rounded-md bg-paper-wash p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <span className="lettering flex h-9 w-9 items-center justify-center rounded-full bg-brand text-lg text-white">
                      {toBnDigits(i + 1)}
                    </span>
                    <step.icon className="h-5 w-5 text-brand" aria-hidden />
                  </div>
                  <h3 className="mb-1 font-bold text-ink">{step.title}</h3>
                  <p className="text-[0.95rem] text-ink-soft">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* -------------------- DIAGNOSTICS -------------------- */}
      {activeTab === "diagnostics" && (
        <section className="space-y-4" aria-labelledby="tab-diagnostics">
          <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t.healthcare.testCategory}>
            {testCats.map(([id, label]) => (
              <button
                key={id}
                id={`btn-diag-${id.toLowerCase()}`}
                type="button"
                className="chip"
                aria-pressed={selectedTestCategory === id}
                onClick={() => setSelectedTestCategory(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <Callout tone="info">
            {bn
              ? "বরিশালের প্রধান ডায়াগনস্টিক সেন্টারগুলোর গড় খরচ থেকে এই মূল্যসীমা। সেন্টারভেদে কম-বেশি হতে পারে।"
              : "Ranges reflect typical fees across Barishal's main diagnostic centres. Prices vary by centre."}
          </Callout>

          <SponsoredSlot
            placement="DIAGNOSTICS"
            scope={selectedTestCategory !== "ALL" ? selectedTestCategory.toLowerCase() : undefined}
            pitch
          />

          {isTestsLoading ? (
            <LoadingRows rows={6} />
          ) : diagnosticTests.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="overflow-hidden rounded-md border border-line">
              <table className="w-full text-left">
                <thead className="bg-paper-wash text-xs text-ink-mute">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">{t.healthcare.testName}</th>
                    <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">{t.healthcare.preparationGuide}</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">{t.healthcare.approxPrice}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {diagnosticTests.map((test) => (
                    <tr key={test.id} className="align-top">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-ink">{bn ? test.testNameBn : test.testName}</p>
                        <p className="text-sm text-ink-mute">{bn ? test.testName : test.testNameBn}</p>
                        {test.turnaroundHours ? (
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-ink-mute">
                            <Clock3 className="h-3.5 w-3.5" aria-hidden />
                            {bn ? `রিপোর্ট ${toBnDigits(test.turnaroundHours)} ঘণ্টায়` : `Report in ${test.turnaroundHours} h`}
                          </p>
                        ) : null}
                        {test.preparationBn && (
                          <p className="mt-1 text-sm text-marigold-900 md:hidden">{bn ? test.preparationBn : test.preparationEn}</p>
                        )}
                      </td>
                      <td className="hidden max-w-xs px-4 py-3.5 text-sm text-ink-soft md:table-cell">
                        {test.preparationBn ? (bn ? test.preparationBn : test.preparationEn) : "—"}
                      </td>
                      <td className="tabular whitespace-nowrap px-4 py-3.5 text-right text-lg font-bold text-ink">
                        {formatCurrency(test.indicativeFeeMin)}–{formatCurrency(test.indicativeFeeMax).replace("৳", "")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* -------------------- BLOOD DONORS -------------------- */}
      {activeTab === "blood" && (
        <section className="space-y-4" aria-labelledby="tab-blood">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t.healthcare.bloodGroup}>
              {BLOOD_GROUPS.map((g) => (
                <button
                  key={g}
                  id={`btn-blood-group-${g.toLowerCase().replace("+", "-plus").replace("-", "-minus")}`}
                  type="button"
                  className="chip tabular min-w-[48px] justify-center font-bold"
                  aria-pressed={selectedBloodGroup === g}
                  onClick={() => setSelectedBloodGroup(g)}
                >
                  {g === "ALL" ? t.common.all : g}
                </button>
              ))}
            </div>
            <button id="btn-register-blood-donor" onClick={() => setIsDonorModalOpen(true)} className="btn-primary shrink-0">
              <Plus className="h-4 w-4" aria-hidden />
              {t.healthcare.registerAsDonor}
            </button>
          </div>

          <Callout tone="urgent">{t.healthcare.emergencyCallOnly}</Callout>

          {isDonorsLoading ? (
            <LoadingRows rows={5} />
          ) : bloodDonors.length === 0 ? (
            <EmptyState message={bn ? "এই গ্রুপের রক্তদাতা এখনো তালিকায় নেই।" : "No donors listed for this group yet."} />
          ) : (
            <ul className="ruled overflow-hidden rounded-md border border-line">
              {bloodDonors.map((donor) => (
                <li key={donor.id} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                  <span className="lettering tabular flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-lal-50 text-xl text-lal-700">
                    {donor.bloodGroup}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-ink">{donor.name}</p>
                    <p className="flex items-center gap-1 text-sm text-ink-mute">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      <span className="truncate">{bn && donor.areaBn ? donor.areaBn : donor.area}</span>
                    </p>
                  </div>
                  <CallButton id={`call-donor-${donor.id}`} phone={donor.phone} variant="call" />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <AppointmentModal doctor={selectedDoctorForBooking} isOpen={!!selectedDoctorForBooking} onClose={() => setSelectedDoctorForBooking(null)} />
      <SerialTrackerModal isOpen={isTrackerOpen} onClose={() => setIsTrackerOpen(false)} />
      <BloodDonorModal isOpen={isDonorModalOpen} onClose={() => setIsDonorModalOpen(false)} />
    </div>
  );
}
