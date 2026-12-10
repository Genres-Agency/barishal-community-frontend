"use client";

import React, { useState } from "react";
import { Eye, EyeOff, RotateCcw, ShieldOff, Trash2, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/redux/hooks";
import { selectCurrentUser } from "@/redux/features/auth/authSlice";
import { Callout, EmptyState, LoadingRows } from "@/components/sign";
import {
  type Account,
  useCreateAdminMutation,
  useDeleteAccountMutation,
  useGetAccountsQuery,
  useSetAccountRoleMutation,
} from "@/redux/features/admins/adminsApi";

const errMsg = (e: any, fallback: string) => {
  const m = e?.data?.message;
  return Array.isArray(m) ? m[0] : m || fallback;
};

/** Who can sign in. Only the super admin can add, revoke or remove; other admins see the list. */
export default function AdminsPanel() {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const me = useAppSelector(selectCurrentUser);
  const isSuper = me?.role === "SUPER_ADMIN";
  const accounts = useGetAccountsQuery();
  const [adding, setAdding] = useState(false);

  const admins = accounts.data?.filter((a) => a.role !== "USER") ?? [];
  const revoked = accounts.data?.filter((a) => a.role === "USER") ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[65ch] text-sm text-ink-soft">
          {bn
            ? "এই সাইটে শুধু অ্যাডমিনরা সাইন ইন করেন। সুপার অ্যাডমিন নতুন অ্যাডমিন যোগ করতে, অ্যাক্সেস বন্ধ করতে বা অ্যাকাউন্ট মুছতে পারেন।"
            : "Only admins sign in to this site. The super admin can add admins, revoke access or remove accounts."}
        </p>
        {isSuper && !adding && (
          <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
            <UserPlus className="h-4 w-4" aria-hidden />
            {bn ? "নতুন অ্যাডমিন" : "Add admin"}
          </button>
        )}
      </div>

      {isSuper && adding && <AddAdminForm onDone={() => setAdding(false)} />}

      {accounts.isLoading ? (
        <LoadingRows rows={3} />
      ) : accounts.isError ? (
        <Callout tone="warn" title={bn ? "তালিকা আনা যায়নি" : "Could not load accounts"}>
          {bn ? "ব্যাকএন্ড চালু আছে কি না দেখুন।" : "Check that the backend is running."}
        </Callout>
      ) : (
        <>
          <ol className="ruled rounded-md border border-line">
            {admins.map((a) => (
              <AccountRow key={a.id} account={a} isMe={a.id === Number(me?.userId)} canManage={isSuper} />
            ))}
          </ol>

          {revoked.length > 0 && (
            <section aria-labelledby="revoked-title" className="space-y-2">
              <h3 id="revoked-title" className="text-sm font-bold text-ink-mute">
                {bn ? "অ্যাক্সেস নেই (সাইন ইন করতে পারবেন না)" : "No access (can't sign in)"}
              </h3>
              <ol className="ruled rounded-md border border-line">
                {revoked.map((a) => (
                  <AccountRow key={a.id} account={a} isMe={false} canManage={isSuper} />
                ))}
              </ol>
            </section>
          )}
          {admins.length === 0 && <EmptyState />}
        </>
      )}
    </div>
  );
}

function AccountRow({ account: a, isMe, canManage }: { account: Account; isMe: boolean; canManage: boolean }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [setRole, { isLoading: saving }] = useSetAccountRoleMutation();
  const [remove, { isLoading: removing }] = useDeleteAccountMutation();
  const [confirm, setConfirm] = useState<"revoke" | "delete" | null>(null);
  const name = `${a.firstName} ${a.lastName}`.trim() || a.email;
  const isSuperRow = a.role === "SUPER_ADMIN";
  const manageable = canManage && !isMe && !isSuperRow;
  const since = new Date(a.createdAt).toLocaleDateString(bn ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  const changeRole = (role: "ADMIN" | "USER") =>
    setRole({ id: a.id, role })
      .unwrap()
      .then(() =>
        toast.success(
          role === "USER"
            ? bn ? `${name}-এর অ্যাক্সেস বন্ধ হয়েছে` : `${name} can no longer sign in`
            : bn ? `${name} আবার অ্যাডমিন` : `${name} is an admin again`,
        ),
      )
      .catch((e) => toast.error(errMsg(e, bn ? "পরিবর্তন হয়নি" : "Could not update")))
      .finally(() => setConfirm(null));

  const doDelete = () =>
    remove(a.id)
      .unwrap()
      .then(() => toast.success(bn ? "অ্যাকাউন্ট মুছে ফেলা হয়েছে" : "Account removed"))
      .catch((e) => toast.error(errMsg(e, bn ? "মোছা যায়নি" : "Could not remove")))
      .finally(() => setConfirm(null));

  return (
    <li className={cn("flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5", (saving || removing) && "opacity-60")}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand text-sm font-bold text-white">
          {a.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={a.avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            name.slice(0, 1).toUpperCase()
          )}
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
            <span className="truncate">{name}</span>
            {isSuperRow ? (
              <span className="rounded-sm bg-brand px-1.5 py-px text-xs font-bold text-white">{bn ? "সুপার অ্যাডমিন" : "Super admin"}</span>
            ) : a.role === "ADMIN" ? (
              <span className="rounded-sm bg-brand-50 px-1.5 py-px text-xs font-bold text-brand-900">{bn ? "অ্যাডমিন" : "Admin"}</span>
            ) : null}
            {isMe && <span className="rounded-sm bg-paper-sunk px-1.5 py-px text-xs font-semibold text-ink-soft">{bn ? "আপনি" : "You"}</span>}
          </p>
          <p className="truncate text-sm text-ink-mute">
            {a.email} · {bn ? `যোগ দিয়েছেন ${since}` : `since ${since}`}
          </p>
        </div>
      </div>

      {manageable && (
        <div className="flex flex-wrap gap-2 sm:justify-end">
          {confirm ? (
            <>
              <button
                type="button"
                className="chip border-lal text-lal"
                disabled={saving || removing}
                onClick={() => (confirm === "revoke" ? changeRole("USER") : doDelete())}
              >
                {confirm === "revoke" ? (bn ? "নিশ্চিত, অ্যাক্সেস বন্ধ" : "Yes, revoke") : bn ? "নিশ্চিত, মুছুন" : "Yes, remove"}
              </button>
              <button type="button" className="chip" onClick={() => setConfirm(null)}>
                {bn ? "না" : "No"}
              </button>
            </>
          ) : a.role === "ADMIN" ? (
            <button type="button" className="chip" onClick={() => setConfirm("revoke")}>
              <ShieldOff className="h-4 w-4" aria-hidden />
              {bn ? "অ্যাক্সেস বন্ধ" : "Revoke access"}
            </button>
          ) : (
            <>
              <button type="button" className="chip" disabled={saving} onClick={() => changeRole("ADMIN")}>
                <RotateCcw className="h-4 w-4" aria-hidden />
                {bn ? "অ্যাডমিন করুন" : "Make admin"}
              </button>
              <button type="button" className="chip" onClick={() => setConfirm("delete")} aria-label={bn ? "অ্যাকাউন্ট মুছুন" : "Remove account"}>
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </>
          )}
        </div>
      )}
    </li>
  );
}

function AddAdminForm({ onDone }: { onDone: () => void }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const [create, { isLoading }] = useCreateAdminMutation();
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [show, setShow] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await create({ firstName: f.firstName.trim(), lastName: f.lastName.trim(), email: f.email.trim().toLowerCase(), password: f.password }).unwrap();
      toast.success(
        bn
          ? "অ্যাডমিন যোগ হয়েছে। পাসওয়ার্ডটি নিরাপদভাবে জানিয়ে দিন, আর প্রথম সাইন ইনের পর বদলাতে বলুন।"
          : "Admin added. Share the password privately and ask them to change it after first sign-in.",
        { duration: 6000 },
      );
      onDone();
    } catch (err) {
      toast.dismiss();
      toast.error(errMsg(err, bn ? "যোগ করা যায়নি" : "Could not add the admin"));
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-md border border-line-strong p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="lettering-semi text-xl text-ink">{bn ? "নতুন অ্যাডমিন" : "Add an admin"}</p>
        <button type="button" className="btn-quiet" onClick={onDone} aria-label={bn ? "বন্ধ করুন" : "Close"}>
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={bn ? "নামের প্রথম অংশ *" : "First name *"}>
          <input className="field" required maxLength={60} value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} />
        </Field>
        <Field label={bn ? "নামের শেষ অংশ" : "Last name"}>
          <input className="field" maxLength={60} value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} />
        </Field>
        <Field label={bn ? "ইমেইল *" : "Email *"}>
          <input className="field" type="email" required autoComplete="off" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </Field>
        <Field label={bn ? "প্রাথমিক পাসওয়ার্ড *" : "Starting password *"} hint={bn ? "কমপক্ষে ৮ অক্ষর" : "At least 8 characters"}>
          <span className="relative block">
            <input
              className="field pr-11"
              type={show ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={f.password}
              onChange={(e) => setF({ ...f, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-ink-mute hover:text-ink"
              aria-label={show ? (bn ? "পাসওয়ার্ড লুকান" : "Hide password") : bn ? "পাসওয়ার্ড দেখুন" : "Show password"}
            >
              {show ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
            </button>
          </span>
        </Field>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn-primary" disabled={isLoading}>
          <UserPlus className="h-4 w-4" aria-hidden />
          {isLoading ? (bn ? "যোগ হচ্ছে…" : "Adding…") : bn ? "অ্যাডমিন যোগ করুন" : "Add admin"}
        </button>
        <button type="button" className="btn-quiet" onClick={onDone}>
          {bn ? "বাতিল" : "Cancel"}
        </button>
      </div>
    </form>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink-mute">{hint}</span>}
    </label>
  );
}
