"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useNavItems } from "./useNavItems";
import { cn } from "@/lib/utils";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const items = useNavItems();

  return (
    <nav
      aria-label="Bottom"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper md:hidden"
    >
      <div className="grid h-16 grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 text-[0.8125rem] font-semibold leading-tight",
                active ? "text-brand" : "text-ink-mute"
              )}
            >
              {active && <span aria-hidden className="absolute inset-x-4 top-0 h-[3px] rounded-b-sm bg-brand" />}
              <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.4 : 2} aria-hidden />
              <span className="max-w-full truncate px-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
