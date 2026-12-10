"use client";

import React, { useState } from "react";
import { useLocale } from "@/lib/i18n";
import SponsoredSlot from "@/components/sponsored/SponsoredSlot";
import {
  useGetFareGuideQuery,
  useGetKuakataPlanQuery,
  useGetRideSharesQuery,
  useCreateRideShareMutation,
} from "@/redux/features/transit/transitApi";
import { ArrowRight, Bike, Bus, CalendarDays, Clock3, Hourglass, Plus, Ship, Umbrella, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Callout, CallButton, EmptyState, LoadingRows, PageBoard, TabStrip, useUrlTab } from "@/components/sign";
import OperatorDirectory from "./OperatorDirectory";

const TABS = ["launches", "buses", "easybike", "kuakata", "rideshare"] as const;
type Tab = (typeof TABS)[number];

const EMPTY_RIDE = {
  origin: "Barishal (Rupatali)",
  destination: "Kuakata Zero Point",
  departureTime: "",
  vehicleType: "MICROBUS",
  availableSeats: "3",
  contactName: "",
  contactPhone: "",
  notes: "",
};

export default function TransitHub({ initialTab = "launches" }: { initialTab?: string }) {
  const { t, locale, toBnDigits, formatCurrency } = useLocale();
  const bn = locale === "bn";
  const [activeTab, setActiveTab] = useUrlTab<Tab>(initialTab as Tab, TABS);
  const [kuakataOrigin, setKuakataOrigin] = useState<"RIVER_PORT" | "NATHULLABAD">("RIVER_PORT");

  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [rideForm, setRideForm] = useState(EMPTY_RIDE);

  const { data: fareGuide = [], isLoading: isFareGuideLoading } = useGetFareGuideQuery();
  const { data: kuakataPlan, isLoading: isKuakataLoading } = useGetKuakataPlanQuery({ origin: kuakataOrigin });
  const { data: rideShares = [], isLoading: isRidesLoading } = useGetRideSharesQuery();
  const [createRideShare, { isLoading: isPostingRide }] = useCreateRideShareMutation();

  const handlePostRideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rideForm.contactPhone || !rideForm.contactName) {
      toast.error(bn ? "দয়া করে নাম ও ফোন নম্বর দিন" : "Please add your name and phone number");
      return;
    }
    try {
      await createRideShare({ ...rideForm, availableSeats: parseInt(rideForm.availableSeats, 10) || 1 }).unwrap();
      toast.success(bn ? "রাইড শেয়ার পোস্ট হয়েছে" : "Ride share posted");
      setIsPostModalOpen(false);
      setRideForm(EMPTY_RIDE);
    } catch {
      toast.error(bn ? "পোস্ট করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।" : "Couldn't post. Check your connection and try again.");
    }
  };

  const tabs = [
    { id: "launches" as const, label: bn ? "লঞ্চ কাউন্টার" : "Launch counters", icon: Ship },
    { id: "buses" as const, label: bn ? "বাস কাউন্টার" : "Bus counters", icon: Bus },
    { id: "easybike" as const, label: bn ? "ইজি-বাইক ভাড়া" : "Easy-bike fares", icon: Bike },
    { id: "kuakata" as const, label: bn ? "কুয়াকাটা যাত্রা" : "Kuakata trip", icon: Umbrella },
    { id: "rideshare" as const, label: bn ? "শেয়ার্ড রাইড" : "Ride share", icon: Users },
  ];

  return (
    <div className="space-y-6">
      <PageBoard icon={Ship} title={t.mobility.title} subtitle={t.mobility.subtitle} />

      <TabStrip label={t.mobility.title} tabs={tabs} active={activeTab} onChange={setActiveTab} />

      {activeTab === "launches" && <OperatorDirectory type="LAUNCH" />}

      {activeTab === "buses" && <OperatorDirectory type="BUS" />}

      {activeTab === "easybike" && (
        <section className="space-y-4" aria-labelledby="tab-easybike">
          <Callout tone="info" title={bn ? "বরিশাল শহরের ইজি-বাইক ভাড়া" : "Barishal city easy-bike fares"}>
            {t.mobility.fareGuideDisclaimer}
          </Callout>
          {isFareGuideLoading ? (
            <LoadingRows rows={6} />
          ) : fareGuide.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="overflow-hidden rounded-md border border-line">
              <table className="w-full text-left">
                <thead className="bg-paper-wash text-xs text-ink-mute">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">{bn ? "যাত্রা" : "Trip"}</th>
                    <th scope="col" className="hidden px-4 py-3 font-medium sm:table-cell">{t.mobility.distance}</th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">{t.mobility.indicativeFare}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {fareGuide.map((fare) => (
                    <tr key={fare.id} className="align-top">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-ink">
                          {bn ? fare.originBn : fare.origin}
                          <ArrowRight className="mx-1.5 inline h-3.5 w-3.5 text-ink-faint" aria-hidden />
                          {bn ? fare.destinationBn : fare.destination}
                        </p>
                        {(fare.notesBn || fare.notesEn) && (
                          <p className="mt-0.5 text-sm text-ink-mute">{bn ? fare.notesBn : fare.notesEn || fare.notesBn}</p>
                        )}
                        {fare.distanceKm && (
                          <p className="text-xs text-ink-mute sm:hidden">
                            ~{toBnDigits(fare.distanceKm)} {bn ? "কিমি" : "km"}
                          </p>
                        )}
                      </td>
                      <td className="tabular hidden whitespace-nowrap px-4 py-3.5 text-ink-soft sm:table-cell">
                        {fare.distanceKm ? `~${toBnDigits(fare.distanceKm)} ${bn ? "কিমি" : "km"}` : "—"}
                      </td>
                      <td className="tabular whitespace-nowrap px-4 py-3.5 text-right text-lg font-bold text-ink">
                        {formatCurrency(fare.indicativeFareMin)}–{formatCurrency(fare.indicativeFareMax).replace("৳", "")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* -------------------- KUAKATA -------------------- */}
      {activeTab === "kuakata" && (
        <section className="space-y-5" aria-labelledby="tab-kuakata">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="lettering-semi text-2xl text-ink">{t.mobility.planKuakataTrip}</h2>
              <p className="text-sm text-ink-mute">
                {bn
                  ? "বরিশাল থেকে কুয়াকাটা: টার্মিনাল বদল, সময় ও ভাড়া ধাপে ধাপে।"
                  : "Barishal to Kuakata, step by step: terminal change, time and fare."}
              </p>
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-ink-soft">
              {bn ? "আপনি বরিশালে কোথায় নামবেন?" : "Where do you arrive in Barishal?"}
            </legend>
            <div className="segmented flex-wrap">
              {(
                [
                  ["RIVER_PORT", bn ? "লঞ্চ ঘাট (নদী বন্দর)" : "River port (launch ghat)", Ship],
                  ["NATHULLABAD", bn ? "নথুল্লাবাদ বাস টার্মিনাল" : "Nathullabad bus terminal", Bus],
                ] as const
              ).map(([id, label, Icon]) => (
                <button key={id} type="button" aria-pressed={kuakataOrigin === id} onClick={() => setKuakataOrigin(id)}>
                  <Icon className="h-4 w-4" aria-hidden />
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          {isKuakataLoading || !kuakataPlan ? (
            <LoadingRows rows={3} />
          ) : (
            <div className="rounded-md border border-line">
              <dl className="grid grid-cols-2 gap-4 border-b border-line bg-paper-wash px-5 py-4">
                <div>
                  <dt className="text-xs text-ink-mute">{bn ? "মোট আনুমানিক সময়" : "Total time (approx.)"}</dt>
                  <dd className="lettering-semi text-2xl text-ink">{kuakataPlan.totalEstimatedHours}</dd>
                </div>
                <div className="text-right">
                  <dt className="text-xs text-ink-mute">{bn ? "গন্তব্য" : "Destination"}</dt>
                  <dd className="lettering-semi text-2xl text-ink">{bn ? kuakataPlan.destinationBn : kuakataPlan.destination}</dd>
                </div>
              </dl>

              <ol className="px-4 py-5 sm:px-5">
                {kuakataPlan.legs.map((leg, i) => {
                  const last = i === kuakataPlan.legs.length - 1;
                  return (
                    <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
                      {!last && <span aria-hidden className="absolute left-[17px] top-10 h-[calc(100%-2.5rem)] w-0.5 bg-brand-100" />}
                      <span className="lettering flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-lg text-white">
                        {toBnDigits(leg.step)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-ink">
                          {bn ? leg.fromBn : leg.from} <ArrowRight className="mx-1 inline h-4 w-4 text-ink-faint" aria-hidden />{" "}
                          {bn ? leg.toBn : leg.to}
                        </p>
                        <p className="text-sm font-semibold text-brand">{bn ? leg.modeBn : leg.mode}</p>
                        <p className="mt-1 text-[0.95rem] text-ink-soft">{bn ? leg.instructionsBn : leg.instructionsEn}</p>
                        <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                          <div className="flex items-center gap-1.5">
                            <Clock3 className="h-4 w-4 text-ink-faint" aria-hidden />
                            <dt className="sr-only">{bn ? "সময়" : "Duration"}</dt>
                            <dd className="text-ink">{bn ? leg.estimatedDurationBn : leg.estimatedDuration}</dd>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Hourglass className="h-4 w-4 text-ink-faint" aria-hidden />
                            <dt className="text-ink-mute">{bn ? "বাড়তি সময় রাখুন" : "Buffer"}</dt>
                            <dd className="font-semibold text-marigold-800">+{toBnDigits(leg.bufferMinutes)} {bn ? "মিনিট" : "min"}</dd>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <dt className="text-ink-mute">{bn ? "ভাড়া" : "Fare"}</dt>
                            <dd className="tabular font-bold text-ink">{leg.indicativeFare}</dd>
                          </div>
                        </dl>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="border-t border-line p-4 sm:px-5">
                <Callout tone="warn" title={bn ? "যাত্রার পরামর্শ" : "Travel advice"}>
                  <p>
                    {bn
                      ? "ভোরে লঞ্চ থেকে নেমে দালাল বা বাড়তি ভাড়ার ফাঁদে পড়বেন না। নদী বন্দরের বাইরের নির্ধারিত স্ট্যান্ড থেকে রূপাতলীর ইজি-বাইকে উঠুন।"
                      : "At the river port at dawn, avoid middlemen. Take a Rupatali-bound easy-bike from the authorised stand outside the port."}
                  </p>
                  <p className="mt-1 text-xs">{bn ? kuakataPlan.disclaimerBn : kuakataPlan.disclaimerEn}</p>
                </Callout>
              </div>
            </div>
          )}
          <SponsoredSlot placement="KUAKATA" pitch />

        </section>
      )}

      {/* -------------------- RIDE SHARE -------------------- */}
      {activeTab === "rideshare" && (
        <section className="space-y-4" aria-labelledby="tab-rideshare">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="lettering-semi text-2xl text-ink">{t.mobility.rideShareBoard}</h2>
              <p className="text-sm text-ink-mute">
                {bn
                  ? "স্থানীয়দের অবাণিজ্যিক রাইড শেয়ার: কুয়াকাটা, ঢাকা ও আশপাশের জেলা।"
                  : "Non-commercial shared seats by residents: Kuakata, Dhaka and nearby districts."}
              </p>
            </div>

            <Dialog open={isPostModalOpen} onOpenChange={setIsPostModalOpen}>
              <DialogTrigger asChild>
                <button className="btn-primary self-start sm:self-auto">
                  <Plus className="h-4 w-4" aria-hidden />
                  {t.mobility.postRide}
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="lettering-semi text-2xl">{t.mobility.postRide}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handlePostRideSubmit} className="space-y-3 pt-1">
                  <FormRow label={t.mobility.origin}>
                    <input className="field" required value={rideForm.origin} onChange={(e) => setRideForm({ ...rideForm, origin: e.target.value })} />
                  </FormRow>
                  <FormRow label={t.mobility.destination}>
                    <input className="field" required value={rideForm.destination} onChange={(e) => setRideForm({ ...rideForm, destination: e.target.value })} />
                  </FormRow>
                  <div className="grid grid-cols-2 gap-3">
                    <FormRow label={t.mobility.departureTime}>
                      <input type="datetime-local" className="field" required value={rideForm.departureTime} onChange={(e) => setRideForm({ ...rideForm, departureTime: e.target.value })} />
                    </FormRow>
                    <FormRow label={t.mobility.availableSeats}>
                      <input type="number" inputMode="numeric" min="1" max="14" className="field" value={rideForm.availableSeats} onChange={(e) => setRideForm({ ...rideForm, availableSeats: e.target.value })} />
                    </FormRow>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <FormRow label={bn ? "আপনার নাম" : "Your name"}>
                      <input className="field" required autoComplete="name" value={rideForm.contactName} onChange={(e) => setRideForm({ ...rideForm, contactName: e.target.value })} />
                    </FormRow>
                    <FormRow label={bn ? "ফোন নম্বর" : "Phone"}>
                      <input type="tel" inputMode="tel" autoComplete="tel" className="field" required placeholder="01XXXXXXXXX" value={rideForm.contactPhone} onChange={(e) => setRideForm({ ...rideForm, contactPhone: e.target.value })} />
                    </FormRow>
                  </div>
                  <FormRow label={t.mobility.notes}>
                    <textarea
                      rows={2}
                      className="field"
                      value={rideForm.notes}
                      onChange={(e) => setRideForm({ ...rideForm, notes: e.target.value })}
                      placeholder={bn ? "গাড়ির ধরন, লাগেজ, শর্ত" : "Vehicle, luggage, conditions"}
                    />
                  </FormRow>
                  <button type="submit" disabled={isPostingRide} className="btn-primary w-full">
                    {isPostingRide ? t.common.loading : bn ? "রাইড পোস্ট করুন" : "Post ride"}
                  </button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {isRidesLoading ? (
            <LoadingRows rows={3} />
          ) : rideShares.length === 0 ? (
            <EmptyState message={bn ? "এখনো কোনো রাইড পোস্ট হয়নি। প্রথম রাইডটি আপনিই পোস্ট করুন।" : "No rides yet. Post the first one."} />
          ) : (
            <ul className="ruled overflow-hidden rounded-md border border-line">
              {rideShares.map((ride) => {
                const d = new Date(ride.departureTime);
                return (
                  <li key={ride.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-5 sm:px-5">
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-ink">
                        {ride.origin} <ArrowRight className="mx-1 inline h-4 w-4 text-ink-faint" aria-hidden /> {ride.destination}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-sm text-ink-mute">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-4 w-4" aria-hidden />
                          {d.toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", weekday: "short" })}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock3 className="h-4 w-4" aria-hidden />
                          {d.toLocaleTimeString(bn ? "bn-BD" : "en-GB", { hour: "numeric", minute: "2-digit" })}
                        </span>
                        <span>{ride.vehicleType}</span>
                        <span className="font-semibold text-ink">
                          {toBnDigits(ride.availableSeats)} {bn ? "সিট খালি" : "seats free"}
                        </span>
                      </p>
                      {ride.notes && <p className="mt-1 text-sm text-ink-soft">{ride.notes}</p>}
                      <p className="mt-1 text-xs text-ink-mute">{ride.contactName}</p>
                    </div>
                    <CallButton phone={ride.contactPhone} className="self-start sm:self-center" />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

function FormRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink-soft">{label}</span>
      {children}
    </label>
  );
}
