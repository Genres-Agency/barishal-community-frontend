"use client";

import React from "react";
import { EyeOff, ExternalLink, Home, Pin, Sparkles, Star } from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n";
import {
  type AdminNewsStory,
  type NewsStatus,
  useGetNewsSettingsQuery,
  useGetNewsStoriesQuery,
  useGetTopNewsQuery,
  useUpdateNewsSettingsMutation,
  useUpdateNewsStoryMutation,
} from "@/redux/features/news/newsApi";
import { EmptyState, LoadingRows } from "@/components/sign";
import { cn } from "@/lib/utils";

function useAgo() {
  const { locale } = useLocale();
  const rtf = new Intl.RelativeTimeFormat(locale === "bn" ? "bn-BD" : "en", { numeric: "auto" });
  return (iso: string) => {
    const mins = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
    if (Math.abs(mins) < 60) return rtf.format(mins, "minute");
    const h = Math.round(mins / 60);
    return Math.abs(h) < 48 ? rtf.format(h, "hour") : rtf.format(Math.round(h / 24), "day");
  };
}

/** Dashboard: what appears under "আজকের বরিশাল খবর" on the home page. */
export default function NewsPanel() {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const settings = useGetNewsSettingsQuery();
  const stories = useGetNewsStoriesQuery(undefined, { pollingInterval: 5 * 60_000 });
  const top = useGetTopNewsQuery();
  const [saveSettings, { isLoading: saving }] = useUpdateNewsSettingsMutation();

  const autopilot = settings.data?.autopilot ?? true;
  const count = settings.data?.count ?? 10;
  const onHome = new Set(top.data?.items.map((i) => i.id) ?? []);
  const featuredCount = stories.data?.filter((s) => s.status === "FEATURED" || s.pinned).length ?? 0;

  const update = (patch: { autopilot?: boolean; count?: number }) =>
    saveSettings(patch)
      .unwrap()
      .then((s) =>
        patch.autopilot !== undefined &&
        toast.success(
          s.autopilot
            ? bn ? "অটোপাইলট চালু: সেরা খবর নিজে থেকেই হোমে যাবে" : "Autopilot on: top stories go to the home page automatically"
            : bn ? "অটোপাইলট বন্ধ: আপনার বাছাই করা খবর হোমে দেখাবে" : "Autopilot off: your picks show on the home page",
        ),
      )
      .catch(() => toast.error(bn ? "সেটিং সংরক্ষণ হয়নি" : "Could not save the setting"));

  const modeLine =
    top.data?.mode === "autopilot"
      ? bn ? "হোমে এখন: অটোপাইলটের বাছাই" : "Home now shows: autopilot picks"
      : top.data?.mode === "manual"
        ? bn ? "হোমে এখন: আপনার বাছাই" : "Home now shows: your picks"
        : top.data?.mode === "autopilot-fallback"
          ? bn ? "হোমে এখন: অটোপাইলট (আপনি এখনো কোনো খবর বাছাই করেননি)" : "Home now shows: autopilot (you haven't picked any stories yet)"
          : "";

  return (
    <div className="space-y-5">
      {/* Autopilot control */}
      <div className="rounded-md border border-line">
        <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="lettering-semi flex items-center gap-2 text-xl text-ink">
              <Sparkles className="h-5 w-5 text-brand" aria-hidden />
              {bn ? "অটোপাইলট" : "Autopilot"}
            </p>
            <p className="mt-1 max-w-[65ch] text-sm text-ink-soft">
              {bn
                ? `চালু থাকলে প্রতি ঘণ্টায় বরিশালের সেরা ${toBnDigits(count)}টি খবর নিজে থেকেই হোমে যায়: যে খবর বেশি পত্রিকায় এসেছে এবং যত নতুন, তত ওপরে। বন্ধ থাকলে নিচে "হোমে রাখুন" চাপা খবরগুলোই দেখাবে।`
                : `When on, the top ${count} Barishal stories go to the home page every hour: more papers and fresher means higher. When off, only stories you mark "Show on home" appear.`}
            </p>
            {modeLine && <p className="mt-2 text-sm font-semibold text-ink">{modeLine}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="segmented" role="group" aria-label={bn ? "খবরের সংখ্যা" : "Number of stories"}>
              {[5, 10, 15].map((n) => (
                <button key={n} type="button" aria-pressed={count === n} onClick={() => update({ count: n })} disabled={saving}>
                  {bn ? `${toBnDigits(n)}টি` : n}
                </button>
              ))}
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autopilot}
              disabled={saving || settings.isLoading}
              onClick={() => update({ autopilot: !autopilot })}
              className={cn(
                "inline-flex min-h-[44px] items-center gap-3 rounded-md border px-3 font-semibold transition-colors",
                autopilot ? "border-brand bg-brand text-white" : "border-line-strong bg-paper text-ink",
              )}
            >
              <span
                className={cn("relative h-6 w-11 rounded-full transition-colors", autopilot ? "bg-white/30" : "bg-paper-sunk")}
                aria-hidden
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-5 w-5 rounded-full transition-all",
                    autopilot ? "left-[1.375rem] bg-white" : "left-0.5 bg-ink-mute",
                  )}
                />
              </span>
              {autopilot ? (bn ? "চালু" : "On") : bn ? "বন্ধ" : "Off"}
            </button>
          </div>
        </div>
        {!autopilot && featuredCount === 0 && (
          <p className="border-t border-line bg-marigold-50 px-4 py-2.5 text-sm text-marigold-900 sm:px-5">
            {bn
              ? "এখনো কোনো খবর বাছাই করা হয়নি, তাই হোম খালি না রেখে অটোপাইলটের বাছাই দেখানো হচ্ছে।"
              : "No stories picked yet, so the home page falls back to autopilot instead of showing nothing."}
          </p>
        )}
      </div>

      {/* Candidate stories */}
      {stories.isLoading ? (
        <LoadingRows rows={6} />
      ) : !stories.data?.length ? (
        <EmptyState
          message={bn ? "গত ৩ দিনে বরিশালের কোনো খবর আসেনি। খবরের উৎস চালু আছে কি না দেখুন।" : "No Barishal stories in the last 3 days. Check that the sources are on."}
        />
      ) : (
        <ol className="ruled rounded-md border border-line">
          {stories.data.map((s) => (
            <StoryRow key={s.id} story={s} onHome={onHome.has(s.id)} autopilot={autopilot} />
          ))}
        </ol>
      )}
    </div>
  );
}

function StoryRow({ story: s, onHome, autopilot }: { story: AdminNewsStory; onHome: boolean; autopilot: boolean }) {
  const { locale, toBnDigits } = useLocale();
  const bn = locale === "bn";
  const ago = useAgo();
  const [update, { isLoading }] = useUpdateNewsStoryMutation();
  const set = (patch: { status?: NewsStatus; pinned?: boolean }) =>
    update({ id: s.id, ...patch })
      .unwrap()
      .catch(() => toast.error(bn ? "পরিবর্তন হয়নি" : "Could not update"));

  const hidden = s.status === "HIDDEN";
  const featured = s.status === "FEATURED";

  return (
    <li className={cn("flex gap-3 px-4 py-3.5 sm:gap-4 sm:px-5", hidden && "opacity-55", isLoading && "opacity-60")}>
      <div className="w-10 shrink-0 text-right" title={bn ? "অটোপাইলট স্কোর" : "Autopilot score"}>
        <p className="lettering tabular text-xl leading-none text-ink">{bn ? toBnDigits(Math.round(s.score)) : Math.round(s.score)}</p>
        <p className="mt-0.5 text-xs text-ink-mute">{bn ? "স্কোর" : "score"}</p>
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-mute">
          {onHome && (
            <span className="inline-flex items-center gap-1 rounded-sm bg-brand px-1.5 py-px text-xs font-bold text-white">
              <Home className="h-3 w-3" aria-hidden />
              {bn ? "হোমে আছে" : "On home"}
            </span>
          )}
          {s.isSensitive && (
            <span className="rounded-sm bg-paper-sunk px-1.5 py-px text-xs font-semibold text-ink-soft">
              {bn ? "অপরাধ/দুর্ঘটনা" : "Crime/accident"}
            </span>
          )}
          <span className="font-semibold text-ink-soft">{s.publisher}</span>
          <span aria-hidden>·</span>
          <span>{ago(s.publishedAt)}</span>
          {s.coverage > 1 && (
            <>
              <span aria-hidden>·</span>
              <span>{bn ? `${toBnDigits(s.coverage)}টি পত্রিকায়` : `${s.coverage} papers`}</span>
            </>
          )}
        </p>
        <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-0.5 block font-semibold leading-snug text-ink hover:text-brand">
          {s.title}
          <ExternalLink className="ml-1 inline h-3.5 w-3.5 text-ink-faint" aria-hidden />
        </a>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            className="chip"
            aria-pressed={featured}
            disabled={isLoading}
            onClick={() => set({ status: featured ? "CANDIDATE" : "FEATURED" })}
            title={autopilot ? (bn ? "অটোপাইলটে এই খবর একটু ওপরে উঠবে" : "Boosts this story under autopilot") : undefined}
          >
            <Star className="h-4 w-4" aria-hidden />
            {bn ? "হোমে রাখুন" : "Show on home"}
          </button>
          <button type="button" className="chip" aria-pressed={s.pinned} disabled={isLoading} onClick={() => set({ pinned: !s.pinned })}>
            <Pin className="h-4 w-4" aria-hidden />
            {bn ? "সবার ওপরে পিন" : "Pin to top"}
          </button>
          <button
            type="button"
            className="chip"
            aria-pressed={hidden}
            disabled={isLoading}
            onClick={() => set({ status: hidden ? "CANDIDATE" : "HIDDEN" })}
          >
            <EyeOff className="h-4 w-4" aria-hidden />
            {hidden ? (bn ? "লুকানো (ফেরান)" : "Hidden (restore)") : bn ? "লুকান" : "Hide"}
          </button>
        </div>
      </div>
    </li>
  );
}
