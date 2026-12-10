"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n";
import { useLoginMutation } from "@/redux/features/auth/authApi";
import { setUser } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import { verifyToken } from "@/utils/verifyToken";

/** Admin sign-in. The backend refuses non-admin accounts with 403. */
export default function LoginForm() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [login, { isLoading }] = useLoginMutation();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const toastId = toast.loading(bn ? "সাইন ইন হচ্ছে…" : "Signing in…");
    try {
      const { accessToken } = await login({ email: email.trim(), password }).unwrap();
      dispatch(setUser({ user: verifyToken(accessToken), token: accessToken }));
      toast.success(bn ? "সাইন ইন হয়েছে" : "Signed in", { id: toastId, duration: 2000 });
      router.push("/admin/notices");
    } catch (error: any) {
      const message =
        error?.status === 401
          ? bn ? "ইমেইল বা পাসওয়ার্ড ভুল" : "Wrong email or password"
          : error?.status === 403
            ? bn ? "এই অ্যাকাউন্টটি অ্যাডমিন নয়। সাইন ইন শুধু অ্যাডমিনদের জন্য।" : "This account isn't an admin. Sign-in is for admins only."
            : bn ? "সাইন ইন করা যায়নি, আবার চেষ্টা করুন" : "Could not sign in, please try again";
      // The shared API layer already toasts 403s with the server's English text; replace it with ours.
      toast.dismiss();
      toast.error(message, { duration: 4000 });
      setPassword("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-md border border-line p-5 sm:p-6">
      <div>
        <h1 className="lettering-semi text-2xl text-ink">{bn ? "অ্যাডমিন সাইন ইন" : "Admin sign-in"}</h1>
      </div>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-ink">{bn ? "ইমেইল" : "Email"}</span>
        <input
          id="email"
          type="email"
          autoComplete="username"
          className="field"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-ink">{bn ? "পাসওয়ার্ড" : "Password"}</span>
        <span className="relative block">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            className="field pr-11"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-mute hover:text-ink"
            aria-label={showPassword ? (bn ? "পাসওয়ার্ড লুকান" : "Hide password") : bn ? "পাসওয়ার্ড দেখুন" : "Show password"}
          >
            {showPassword ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        </span>
      </label>
      <button type="submit" className="btn-primary w-full" disabled={isLoading}>
        <LogIn className="h-4 w-4" aria-hidden />
        {isLoading ? (bn ? "সাইন ইন হচ্ছে…" : "Signing in…") : bn ? "সাইন ইন" : "Sign in"}
      </button>
    </form>
  );
}
