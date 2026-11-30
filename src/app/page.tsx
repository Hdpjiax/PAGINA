"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ProductCardSkeleton } from "@/components/ui/Skeleton";
import { useTranslation } from "@/i18n/useTranslation";

export default function HomePage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero />

      {/* Editorial Hero Section */}
      <section className="relative flex min-h-[92vh] items-center overflow-hidden bg-[#1C1917]">
        <Image
          src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=85"
          alt="Atelier Home Editorial Living Room"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/80 via-[#1C1917]/35 to-[#1C1917]/40" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-24 pb-16 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF8F5] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#C67D53]" />
              {t.hero.eyebrow}
            </span>

            <h1 className="mt-6 font-serif text-4xl leading-[1.08] font-medium tracking-tight text-[#FAF8F5] sm:text-6xl lg:text-[64px]">
              {t.hero.title}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#E7E2DA]/90 sm:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button variant="terracotta" size="lg">
                {t.hero.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-white/35 text-[#FAF8F5] hover:border-white hover:bg-white/10"
              >
                {t.hero.ctaSecondary}
              </Button>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#FAF8F5]/75">
          <span>{t.hero.scrollHint}</span>
          <ArrowDown className="h-4 w-4 animate-bounce text-[#C67D53]" />
        </div>
      </section>

      {/* Phase 1 Design System & i18n Foundation Preview */}
      <section
        id="collections"
        className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#E7E2DA] pb-8">
          <div>
            <Badge variant="terracotta">{t.brand.tagline}</Badge>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
              {t.store.featuredTitle}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#78716C]">
              {t.store.featuredSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="new">{t.store.newBadge}</Badge>
            <Badge variant="sale">{t.store.saveBadge} 20%</Badge>
            <Badge variant="outline">{t.store.inStock}</Badge>
          </div>
        </div>

        {/* Skeleton Grid Preview for Phase 2 Catalog */}
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
          <ProductCardSkeleton />
        </div>
      </section>

      <Footer />
    </div>
  );
}
