"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Tag } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { usePromotionsStore } from "@/store/usePromotionsStore";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export function PromoBannerSection() {
  const { locale, localize } = useTranslation();
  const banners = usePromotionsStore((s) => s.banners);
  const setActiveCategory = useUIStore((s) => s.setActiveCategory);
  const applyCoupon = useCartStore((s) => s.applyCoupon);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const activeBanners = mounted ? banners.filter((b) => b.active) : [];
  if (activeBanners.length === 0) return null;

  const banner = activeBanners[0];

  const handleExplore = () => {
    setActiveCategory(banner.targetCategory);
    if (banner.couponCode) {
      applyCoupon(banner.couponCode);
    }
    const el = document.getElementById("collections");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#E7E2DA] bg-[#1C1917] text-[#FAF8F5] shadow-2xl lg:grid-cols-12"
      >
        {/* Text Column */}
        <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-6">
          <div>
            <Badge variant="sale">{localize(banner.badge)}</Badge>
          </div>
          <h2 className="mt-4 font-serif text-3xl sm:text-4xl font-medium leading-tight">
            {localize(banner.title)}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#E7E2DA]/80">
            {localize(banner.subtitle)}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <Button variant="terracotta" size="lg" onClick={handleExplore}>
              {localize(banner.ctaLabel)}
              <ArrowRight className="h-4 w-4" />
            </Button>

            {banner.couponCode && (
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs">
                <Tag className="h-3.5 w-3.5 text-[#C67D53]" />
                <span className="text-[#E7E2DA]/70">
                  {locale === "es" ? "Código:" : "Code:"}
                </span>
                <span className="font-mono font-semibold text-[#FAF8F5]">
                  {banner.couponCode}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Image Column */}
        <div className="relative min-h-[280px] lg:col-span-6">
          <Image
            src={banner.image}
            alt={localize(banner.title)}
            fill
            unoptimized={banner.image.startsWith("data:")}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C1917] via-transparent to-transparent lg:w-24" />
        </div>
      </motion.div>
    </section>
  );
}
