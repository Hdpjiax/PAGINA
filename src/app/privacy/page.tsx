"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { useTranslation } from "@/i18n/useTranslation";

export default function PrivacyPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-32 pb-20 sm:px-6 space-y-8">
        <div className="border-b border-[#E7E2DA] pb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#78716C] hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.admin.backToStore}
          </Link>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
            <Shield className="h-3.5 w-3.5" />
            {t.pages.privacy.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#1C1917]">
            {t.pages.privacy.title}
          </h1>
          <p className="mt-1 text-xs text-[#78716C]">{t.pages.privacy.updated}</p>
        </div>

        <div className="space-y-6">
          {t.pages.privacy.sections.map((sec) => (
            <section
              key={sec.title}
              className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm"
            >
              <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                {sec.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#78716C]">
                {sec.body}
              </p>
            </section>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
