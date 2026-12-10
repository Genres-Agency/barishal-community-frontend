"use client";

import { Briefcase, Home, Ship, Stethoscope, Wrench, type LucideIcon } from "lucide-react";
import { useLocale } from "@/lib/i18n";

export type NavItem = { label: string; href: string; icon: LucideIcon; match: (p: string) => boolean };

export function useNavItems(): NavItem[] {
  const { t, locale } = useLocale();
  const bn = locale === "bn";
  return [
    { label: t.navigation.home, href: "/", icon: Home, match: (p) => p === "/" },
    { label: bn ? "যাতায়াত" : "Transit", href: "/transit", icon: Ship, match: (p) => p.startsWith("/transit") },
    { label: bn ? "ডাক্তার" : "Doctors", href: "/healthcare", icon: Stethoscope, match: (p) => p.startsWith("/healthcare") },
    { label: bn ? "সেবা" : "Services", href: "/services", icon: Wrench, match: (p) => p.startsWith("/services") },
    { label: bn ? "চাকরি" : "Jobs", href: "/jobs", icon: Briefcase, match: (p) => p.startsWith("/jobs") },
  ];
}
