"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Award, Sparkles } from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-32 pb-20 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C67D53]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A8643E]">
              <Sparkles className="h-3.5 w-3.5" />
              {t.brand.name}
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium leading-tight text-[#1C1917]">
              {t.pages.about.title}
            </h1>
            <p className="text-sm leading-relaxed text-[#78716C]">
              {t.pages.about.subtitle}
            </p>
            <div className="pt-2">
              <Link href="/collections/all">
                <Button variant="terracotta" size="lg">
                  {t.hero.ctaPrimary}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#E7E2DA] lg:col-span-6">
            <Image
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85"
              alt={t.brand.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {t.pages.about.pillars.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl border border-[#E7E2DA] bg-white p-6 space-y-2 shadow-sm"
            >
              <Award className="h-5 w-5 text-[#C67D53]" />
              <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                {item.title}
              </h2>
              <p className="text-xs leading-relaxed text-[#78716C]">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
