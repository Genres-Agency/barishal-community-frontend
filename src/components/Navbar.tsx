"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useLocale } from "@/lib/i18n";
import EmergencyQuickBar from "./emergency/EmergencyQuickBar";
import MobileBottomNav from "./navigation/MobileBottomNav";
import Wordmark from "./brand/Wordmark";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout, selectCurrentUser } from "@/redux/features/auth/authSlice";
import { useGetUserQuery } from "@/redux/features/auth/authApi";
import { Megaphone, Search, Menu, X, LogOut, ShieldCheck } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { cn } from "@/lib/utils";
import { useNavItems } from "./navigation/useNavItems";

function LanguageSwitch({ className }: { className?: string }) {
  const { locale, setLocale } = useLocale();
  return (
    <div
      role="group"
      aria-label={locale === "bn" ? "ভাষা" : "Language"}
      className={cn("inline-flex h-9 items-center rounded-md border border-line-strong p-0.5 text-sm font-semibold", className)}
    >
      {(["bn", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={locale === l}
          onClick={() => setLocale(l)}
          className={cn(
            "h-full rounded-[3px] px-2.5 transition-colors",
            locale === l ? "bg-ink text-white" : "text-ink-mute hover:text-ink"
          )}
        >
          {l === "bn" ? "বাংলা" : "EN"}
        </button>
      ))}
    </div>
  );
}

export default function Navbar() {
  const { locale, t } = useLocale();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const userData = useAppSelector(selectCurrentUser);
  const navItems = useNavItems();
  const isAdmin = userData?.role === "ADMIN" || userData?.role === "SUPER_ADMIN";
  const { data: user } = useGetUserQuery(undefined, { skip: !isAdmin });

  useEffect(() => setIsMenuOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    dispatch(logout());
    router.push("/");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  // /users/me returns the user object directly; older responses wrapped it in { data }.
  const me = (user?.data ?? user) as { firstName?: string; lastName?: string; email?: string; avatar?: string } | undefined;
  const firstName = me?.firstName;

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-paper">
        <div className="container flex h-[var(--header-h)] items-center gap-4">
          <Link href="/" aria-label={t.common.siteTitle} className="shrink-0">
            <Wordmark locale={locale} />
          </Link>

          <nav aria-label={locale === "bn" ? "প্রধান মেনু" : "Main"} className="hidden h-full items-stretch lg:flex">
            {navItems.slice(1).map((item) => {
              const Icon = item.icon;
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-1.5 px-3 text-[0.95rem] font-semibold transition-colors",
                    active ? "text-brand" : "text-ink-soft hover:text-ink"
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                  {item.label}
                  {active && <span aria-hidden className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-sm bg-brand" />}
                </Link>
              );
            })}
          </nav>

          <form onSubmit={handleSearch} role="search" className="ml-auto hidden max-w-xs flex-1 md:block">
            <label className="relative block">
              <span className="sr-only">{t.common.searchPlaceholder}</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={locale === "bn" ? "লঞ্চ, ডাক্তার, সেবা খুঁজুন" : "Search launches, doctors, services"}
                className="h-10 w-full rounded-md border border-line-strong bg-paper-wash pl-9 pr-3 text-sm text-ink transition-colors placeholder:text-ink-faint focus:border-brand focus:bg-paper focus:outline-none"
              />
            </label>
          </form>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <LanguageSwitch className="hidden sm:inline-flex" />

            {/* Residents never sign in; only a signed-in admin sees an account menu. */}
            {isAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="rounded-full p-0.5 hover:bg-paper-wash" aria-label={t.common.myProfile}>
                    <Avatar className="h-9 w-9">
                      {me?.avatar && <AvatarImage src={me.avatar} alt="" />}
                      <AvatarFallback className="bg-brand text-sm font-bold text-white">
                        {firstName?.slice(0, 1) || "U"}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <div className="border-b border-line px-3 py-2">
                    <p className="truncate text-sm font-semibold text-ink">
                      {firstName ? `${firstName} ${me?.lastName || ""}` : t.common.myProfile}
                    </p>
                    <p className="truncate text-xs text-ink-mute">{me?.email || userData?.userId}</p>
                  </div>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/notices" className="flex cursor-pointer items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-ink-mute" />
                      {locale === "bn" ? "ড্যাশবোর্ড" : "Dashboard"}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="flex cursor-pointer items-center gap-2 text-lal focus:text-lal">
                    <LogOut className="h-4 w-4" />
                    {t.common.signOut}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md text-ink hover:bg-paper-wash lg:hidden"
              aria-label={locale === "bn" ? "মেনু খুলুন" : "Open menu"}
              aria-expanded={isMenuOpen}
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <EmergencyQuickBar />
      <MobileBottomNav />

      {isMenuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label={locale === "bn" ? "মেনু" : "Menu"}>
          <button className="absolute inset-0 bg-ink/40" aria-label={t.common.close} onClick={() => setIsMenuOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-paper shadow-lift animate-in slide-in-from-right duration-200">
            <div className="flex h-[var(--header-h)] items-center justify-between border-b border-line px-4">
              <Wordmark locale={locale} size="sm" />
              <button
                onClick={() => setIsMenuOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-paper-wash"
                aria-label={t.common.close}
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              <form onSubmit={handleSearch} role="search">
                <label className="relative block">
                  <span className="sr-only">{t.common.searchPlaceholder}</span>
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-faint" aria-hidden />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.common.searchPlaceholder}
                    className="field pl-10"
                  />
                </label>
              </form>

              <nav className="ruled rounded-md border border-line">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = item.match(pathname);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-[52px] items-center gap-3 px-4 text-base font-semibold",
                        active ? "text-brand" : "text-ink"
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden />
                      {item.label}
                    </Link>
                  );
                })}
                <Link href="/services?tab=notices" className="flex min-h-[52px] items-center gap-3 px-4 text-base font-semibold text-ink">
                  <Megaphone className="h-5 w-5" aria-hidden />
                  {locale === "bn" ? "নোটিশবোর্ড" : "Noticeboard"}
                </Link>
              </nav>

              <div>
                <p className="mb-2 text-sm font-semibold text-ink-mute">{t.common.language}</p>
                <LanguageSwitch className="h-11 w-full [&>button]:flex-1" />
              </div>
            </div>

            {isAdmin && (
              <div className="space-y-2 border-t border-line p-4 safe-bottom">
                <Link href="/admin/notices" className="btn-quiet w-full">
                  <ShieldCheck className="h-4 w-4" />
                  {locale === "bn" ? "ড্যাশবোর্ড" : "Dashboard"}
                </Link>
                <button onClick={handleLogout} className="btn-quiet w-full text-lal">
                  <LogOut className="h-4 w-4" />
                  {t.common.signOut}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
