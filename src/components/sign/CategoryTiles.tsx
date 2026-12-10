"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CategoryTile {
  key: string;
  Icon: LucideIcon;
  name: string;
  /** Full name for the tooltip when the tile shortens it. */
  fullName?: string;
  count?: number;
}

/**
 * Category filter as icon tiles, like the signs on a hospital or market corridor.
 * Scrolls sideways on phones, wraps from tablet up. The selected tile is solid green.
 */
export default function CategoryTiles({
  label,
  tiles,
  selected,
  onSelect,
  countLabel,
  idPrefix,
}: {
  label: string;
  tiles: CategoryTile[];
  selected: string;
  onSelect: (key: string) => void;
  /** Turns a count into the small line under the name, e.g. "২ জন ডাক্তার". */
  countLabel: (n: number) => string;
  idPrefix: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
    >
      {tiles.map(({ key, Icon, name, fullName, count }) => {
        const on = selected === key;
        return (
          <button
            key={key}
            id={`${idPrefix}-${key}`}
            type="button"
            aria-pressed={on}
            onClick={() => onSelect(key)}
            className={cn(
              "group flex w-[172px] shrink-0 snap-start items-center gap-3 rounded-md border py-2.5 pl-2.5 pr-4 text-left transition-colors sm:w-auto",
              on ? "border-brand bg-brand text-white" : "border-line bg-paper text-ink hover:border-brand hover:bg-brand-50",
            )}
          >
            <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-md", on ? "bg-white/15 text-white" : "bg-brand-50 text-brand group-hover:bg-white")}>
              <Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="line-clamp-2 font-semibold leading-snug sm:line-clamp-none sm:whitespace-nowrap" title={fullName ?? name}>
                {name}
              </span>
              {count !== undefined && <span className={cn("tabular block text-xs", on ? "text-white/80" : "text-ink-mute")}>{countLabel(count)}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
