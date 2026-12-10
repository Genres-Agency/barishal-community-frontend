import {
  Activity,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartHandshake,
  HeartPulse,
  Microscope,
  Pill,
  Ribbon,
  Smile,
  Stethoscope,
  Syringe,
  type LucideIcon,
} from "lucide-react";

/** Icon names stored on each specialty (admin picks one), mapped to the lucide icons this build ships. */
const SPECIALTY_ICONS: Record<string, LucideIcon> = {
  Activity,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartHandshake,
  HeartPulse,
  Microscope,
  Pill,
  Ribbon,
  Smile,
  Stethoscope,
  Syringe,
  UserHeart: HeartHandshake, // older seed name; lucide has no UserHeart
};

export const SPECIALTY_ICON_NAMES = Object.keys(SPECIALTY_ICONS).filter((n) => n !== "UserHeart");

export const specialtyIcon = (name?: string | null): LucideIcon => (name && SPECIALTY_ICONS[name]) || Stethoscope;

/** "কার্ডিওলজি (হৃদরোগ বিশেষজ্ঞ)" → ["কার্ডিওলজি", "হৃদরোগ বিশেষজ্ঞ"]: the bracketed plain name is what people recognise. */
export function splitSpecialtyName(name: string): [string, string] {
  const i = name.indexOf("(");
  if (i < 0) return [name, ""];
  return [name.slice(0, i).trim(), name.slice(i + 1).replace(/\)\s*$/, "").trim()];
}
