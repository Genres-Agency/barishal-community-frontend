import {
  BatteryCharging,
  Candy,
  Car,
  Fish,
  Hammer,
  House,
  Paintbrush,
  Scissors,
  Shirt,
  Snowflake,
  Store,
  Sun,
  Truck,
  UtensilsCrossed,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

/** Icons an admin can give a service or shop category. */
const ICONS: Record<string, LucideIcon> = {
  Zap,
  Wrench,
  Snowflake,
  House,
  BatteryCharging,
  Hammer,
  Paintbrush,
  Car,
  Truck,
  Scissors,
  Shirt,
  Sun,
  Store,
  Candy,
  Fish,
  UtensilsCrossed,
};

/** Older seed rows store an emoji instead of an icon name. */
const EMOJI: Record<string, LucideIcon> = {
  "⚡": Zap,
  "🔧": Wrench,
  "❄️": Snowflake,
  "🏠": House,
  "🔋": BatteryCharging,
  "🍬": Candy,
  "🐟": Fish,
  "🍛": UtensilsCrossed,
};

export const DIRECTORY_ICON_NAMES = Object.keys(ICONS);

export const directoryIcon = (name: string | null | undefined, fallback: LucideIcon): LucideIcon =>
  (name && (ICONS[name] ?? EMOJI[name])) || fallback;
