"use client";

import LoginForm from "@/components/auth/LoginForm";
import Wordmark from "@/components/brand/Wordmark";
import { useLocale } from "@/lib/i18n";

/** Admin sign-in. Residents never need an account: every request on the site works without one. */
export default function AuthPage() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  return (
    <div className="container flex justify-center py-10 sm:py-16">
      <div className="w-full max-w-[420px]">
        <div className="mb-8 text-center">
          <Wordmark locale={locale} size="lg" />
          <p className="mt-3 text-ink-soft">
            {bn ? "শুধু অ্যাডমিনদের জন্য। সাধারণ ব্যবহারে কোনো অ্যাকাউন্ট লাগে না।" : "For admins only. You don't need an account to use the site."}
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
