import React from "react";
import { cn } from "@/lib/utils";

/**
 * The signboard wordmark: "বরিশাল" painted on a small brand board,
 * "কমিউনিটি" lettered beside it in ink.
 */
export default function Wordmark({
  locale = "bn",
  size = "md",
  inverted = false,
  className,
}: {
  locale?: "bn" | "en";
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
  className?: string;
}) {
  const first = locale === "bn" ? "বরিশাল" : "Barishal";
  const second = locale === "bn" ? "কমিউনিটি" : "Community";
  const text = { sm: "text-lg", md: "text-xl", lg: "text-3xl" }[size];
  const pad = { sm: "px-2 py-0.5", md: "px-2.5 py-1", lg: "px-3.5 py-1.5" }[size];
  return (
    <span className={cn("inline-flex items-center gap-1.5 leading-none", className)}>
      <span
        className={cn(
          "lettering rounded-[3px]",
          inverted ? "bg-white text-brand" : "bg-brand text-white",
          text,
          pad
        )}
        style={{ outline: `1px solid ${inverted ? "rgba(10,92,69,.45)" : "rgba(255,255,255,.55)"}`, outlineOffset: "-4px" }}
      >
        {first}
      </span>
      <span className={cn("lettering", inverted ? "text-white" : "text-ink", text)}>{second}</span>
    </span>
  );
}
