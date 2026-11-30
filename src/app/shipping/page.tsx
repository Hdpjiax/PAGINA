"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Truck, RotateCcw, ShieldCheck, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";

const SECTION_ICONS = [Truck, RotateCcw, ShieldCheck];

export default function ShippingPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-32 pb-20 sm:px-6 space-y-10">
        <div className="border-b border-[#E7E2DA] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
            {t.pages.shipping.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#1C1917]">
            {t.pages.shipping.title}
          </h1>
        </div>

        <div className="space-y-6">
          {t.pages.shipping.sections.map((sec, idx) => {
            const Icon = SECTION_ICONS[idx] ?? Truck;
            return (
              <motion.div
                key={sec.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 flex gap-4 shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3EFE9] text-[#C67D53]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                    {sec.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#78716C]">
                    {sec.body}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/track">
            <Button variant="primary" size="md">
              {t.pages.shipping.trackCta}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/collections/all">
            <Button variant="outline" size="md">
              {t.pages.shipping.browseCta}
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
