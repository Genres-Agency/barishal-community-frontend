"use client";

import React from "react";
import Link from "next/link";
import { FileText, Mail, ShieldCheck } from "lucide-react";
import { PageBoard } from "@/components/sign";
import { useLocale } from "@/lib/i18n";
import { CONTACT_EMAIL } from "@/lib/site";
import type { L, LegalDoc } from "@/lib/legal";

/** Turns "{email}" in a sentence into a mailto link. */
export function WithEmail({ text }: { text: string }) {
  const parts = text.split("{email}");
  return (
    <>
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {part}
          {i < parts.length - 1 && (
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-brand underline-offset-2 hover:underline">
              {CONTACT_EMAIL}
            </a>
          )}
        </React.Fragment>
      ))}
    </>
  );
}

export function ContactCard({ title, body }: { title: L; body: L }) {
  const { locale } = useLocale();
  const t = (v: L) => (locale === "bn" ? v.bn : v.en);
  return (
    <section className="rounded-md border border-line bg-paper-wash px-5 py-5 sm:px-6">
      <h2 className="lettering-semi text-xl text-ink">{t(title)}</h2>
      <p className="mt-2 max-w-[60ch] text-ink-soft">{t(body)}</p>
      <a href={`mailto:${CONTACT_EMAIL}`} className="btn-primary mt-4 inline-flex items-center gap-2">
        <Mail className="h-4 w-4" aria-hidden />
        {CONTACT_EMAIL}
      </a>
    </section>
  );
}

const ICONS = { privacy: ShieldCheck, terms: FileText } as const;

export default function LegalDocument({ doc, icon }: { doc: LegalDoc; icon: keyof typeof ICONS }) {
  const { locale } = useLocale();
  const bn = locale === "bn";
  const t = (v: L) => (bn ? v.bn : v.en);

  return (
    <div className="space-y-8">
      <PageBoard icon={ICONS[icon]} title={t(doc.title)} subtitle={t(doc.intro)} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12 [&>*]:min-w-0">
        <nav aria-label={bn ? "এই পেজে" : "On this page"} className="hidden lg:block">
          <div className="sticky top-24">
            <p className="mb-2 text-sm font-semibold text-ink-mute">{bn ? "এই পেজে" : "On this page"}</p>
            <ol className="space-y-1.5 text-sm">
              {doc.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-ink-soft hover:text-brand hover:underline">
                    {t(s.title)}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="max-w-[70ch] space-y-8">
          <p className="text-sm text-ink-mute">
            {bn ? "সর্বশেষ হালনাগাদ: " : "Last updated: "}
            {t(doc.updated)}
          </p>

          {doc.sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-24 border-t border-line pt-6">
              <h2 id={`${s.id}-title`} className="lettering-semi mb-3 text-2xl text-ink">
                {t(s.title)}
              </h2>
              <div className="space-y-3 text-ink-soft">
                {s.blocks.map((b, i) =>
                  "list" in b ? (
                    <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-brand">
                      {b.list.map((item, j) => (
                        <li key={j}>
                          <WithEmail text={t(item)} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p key={i}>
                      <WithEmail text={t(b)} />
                    </p>
                  ),
                )}
              </div>
            </section>
          ))}

          <ContactCard
            title={{ bn: "প্রশ্ন থাকলে যোগাযোগ করুন", en: "Questions?" }}
            body={{
              bn: "এই পেজ নিয়ে কোনো প্রশ্ন বা অনুরোধ থাকলে ইমেইল করুন।",
              en: "If you have a question or request about this page, send us an email.",
            }}
          />

          <p className="text-sm text-ink-mute">
            {bn ? "আরও দেখুন: " : "See also: "}
            <Link href="/privacy" className="hover:text-brand hover:underline">
              {bn ? "গোপনীয়তা নীতি" : "Privacy policy"}
            </Link>
            {" · "}
            <Link href="/terms" className="hover:text-brand hover:underline">
              {bn ? "শর্তাবলি" : "Terms and conditions"}
            </Link>
            {" · "}
            <Link href="/about" className="hover:text-brand hover:underline">
              {bn ? "আমাদের সম্পর্কে" : "About us"}
            </Link>
          </p>
        </article>
      </div>
    </div>
  );
}
