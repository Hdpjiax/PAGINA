"use client";

import React, { useMemo, useSyncExternalStore } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDown, ArrowRight, Sparkles, ShieldCheck, Truck, Award } from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { CategoryTabs } from "@/components/store/CategoryTabs";
import { ProductCard } from "@/components/store/ProductCard";
import { ShopTheRoom } from "@/components/store/ShopTheRoom";
import { QuickViewModal } from "@/components/store/QuickViewModal";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useUIStore } from "@/store/useUIStore";

export default function HomePage() {
  const { locale, t } = useTranslation();
  const products = useCatalogStore((s) => s.products);
  const activeCategory = useUIStore((s) => s.activeCategory);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const filteredProducts = useMemo(() => {
    const active = products.filter((p) => p.active);
    if (activeCategory === "all") return active;
    return active.filter((p) => p.category === activeCategory);
  }, [products, activeCategory]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth" });
  };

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
              <Button
                variant="terracotta"
                size="lg"
                onClick={() => scrollToSection("collections")}
              >
                {t.hero.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => scrollToSection("shop-the-room")}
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

      {/* Catalog Section with Animated Category Tabs */}
      <section
        id="collections"
        className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-6 border-b border-[#E7E2DA] pb-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
                {t.brand.tagline}
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
                {t.store.featuredTitle}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#78716C]">
                {t.store.featuredSubtitle}
              </p>
            </div>

            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#78716C]">
              {t.store.showing}{" "}
              <span className="font-semibold text-[#1C1917]">
                {mounted ? filteredProducts.length : 24}
              </span>{" "}
              {t.store.pieces}
            </p>
          </div>

          <CategoryTabs />
        </div>

        {/* Product Grid */}
        <motion.div
          layout
          id="new-arrivals"
          className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Shop the Room Interactive Scene */}
      <ShopTheRoom />

      {/* Editorial Value Pillars */}
      <section className="border-y border-[#E7E2DA] bg-[#F3EFE9]/70">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1C1917] text-[#FAF8F5]">
              <Award className="h-5 w-5 text-[#C67D53]" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-medium text-[#1C1917]">
                {locale === "es" ? "Materiales Certificados" : "Certified Noble Materials"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#78716C]">
                {locale === "es"
                  ? "Roble europeo FSC, lino belga y piedra travertino seleccionada pieza por pieza."
                  : "FSC European oak, Belgian linen, and hand-selected natural travertine."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1C1917] text-[#FAF8F5]">
              <Truck className="h-5 w-5 text-[#C67D53]" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-medium text-[#1C1917]">
                {locale === "es" ? "Entrega White-Glove" : "White-Glove Delivery"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#78716C]">
                {locale === "es"
                  ? "Envío gratuito en pedidos mayores a $1,200 USD con armado en tu habitación."
                  : "Complimentary delivery over $1,200 USD with in-room placement."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1C1917] text-[#FAF8F5]">
              <ShieldCheck className="h-5 w-5 text-[#C67D53]" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-medium text-[#1C1917]">
                {locale === "es" ? "Garantía Estructural 5 Años" : "5-Year Structural Warranty"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#78716C]">
                {locale === "es"
                  ? "Respaldo total en ensambles de madera maciza, herrajes y tapicería."
                  : "Full coverage across solid wood joinery, hardware, and upholstery."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <QuickViewModal />
      <Footer />
    </div>
  );
}
