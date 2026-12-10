"use client";

import { LayoutGrid } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import CategoryTiles from "@/components/sign/CategoryTiles";
import { specialtyIcon, splitSpecialtyName } from "@/lib/specialty-icons";
import type { DoctorSpecialtyItem } from "@/redux/features/healthcare/healthcareApi";

/** Department picker for the doctors list, matching the home page tiles. */
export default function SpecialtyPicker({
  specialties,
  selected,
  onSelect,
  total,
}: {
  specialties: DoctorSpecialtyItem[];
  selected: number | null;
  onSelect: (id: number | null) => void;
  total: number;
}) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";

  return (
    <CategoryTiles
      idPrefix="spec-pill"
      label={bn ? "বিভাগ বেছে নিন" : "Choose a department"}
      selected={selected === null ? "all" : String(selected)}
      onSelect={(k) => onSelect(k === "all" ? null : Number(k))}
      countLabel={(n) => (n > 0 ? (bn ? `${toBnDigits(n)} জন ডাক্তার` : `${n} doctor${n > 1 ? "s" : ""}`) : bn ? "শিগগিরই" : "Soon")}
      tiles={[
        { key: "all", Icon: LayoutGrid, name: bn ? "সব বিভাগ" : "All departments", count: total },
        ...specialties.map((sp) => {
          const full = bn ? sp.nameBn : sp.name;
          return { key: String(sp.id), Icon: specialtyIcon(sp.icon), name: splitSpecialtyName(full)[0], fullName: full, count: sp.doctorCount };
        }),
      ]}
    />
  );
}
