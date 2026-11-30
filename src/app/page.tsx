"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  Award,
  Pause,
  Play,
} from "lucide-react";
import { AnnouncementBar } from "@/components/store/AnnouncementBar";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { MaterialMarquee } from "@/components/store/MaterialMarquee";
import { PromoBannerSection } from "@/components/store/PromoBannerSection";
import { CategoryTabs } from "@/components/store/CategoryTabs";
import { ProductCard } from "@/components/store/ProductCard";
import { ShopTheRoom } from "@/components/store/ShopTheRoom";
import { Button } from "@/components/ui/Button";
import { useHydrated } from "@/hooks/useHydrated";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";

const HERO_VIDEO_URL =
  "https://videos.pexels.com/video-files/7578552/7578552-uhd_2560_1440_30fps.mp4";
const HERO_POSTER_URL =
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=2000&q=85";

export default function HomePage() {
  const { locale, t, localize } = useTranslation();
  const products = useCatalogStore((s) => s.products);
  const categories = useCatalogStore((s) => s.categories);

  const mounted = useHydrated();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroTextY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);
  const heroMediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const heroMediaY = useTransform(scrollYProgress, [0, 1], [0, 45]);

  const featuredProducts = useMemo(() => {
    const active = products.filter((p) => p.active);
    const featured = active.filter((p) => p.isFeatured);
    return (featured.length >= 4 ? featured : active).slice(0, 8);
  }, [products]);

  const categoryShowcase = useMemo(() => {
    return [...categories]
      .filter((c) => c.visible && c.slug !== "all")
      .sort((a, b) => a.order - b.order)
      .map((cat) => {
        const firstProd = products.find(
          (p) => p.active && p.category === cat.slug
        );
        const count = products.filter(
          (p) => p.active && p.category === cat.slug
        ).length;
        return {
          ...cat,
          image:
            firstProd?.images[0] ??
            "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80",
          count,
        };
      });
  }, [categories, products]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleVideo = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setVideoPlaying(true);
    } else {
      videoRef.current.pause();
      setVideoPlaying(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <AnnouncementBar />
      <Navbar overHero />

      {/* Editorial Video Hero Section with Scroll Parallax */}
      <section
        ref={heroRef}
        className="relative flex min-h-[76vh] sm:min-h-[92vh] items-center overflow-hidden bg-[#1C1917]"
      >
        <motion.div
          style={{ scale: heroMediaScale, y: heroMediaY }}
          className="absolute inset-0 will-change-transform"
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            poster={HERO_POSTER_URL}
            className="h-full w-full object-cover object-center opacity-75"
          >
            <source src={HERO_VIDEO_URL} type="video/mp4" />
          </video>
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/85 via-[#1C1917]/35 to-[#1C1917]/50" />

        <motion.div
          style={{ y: heroTextY, opacity: heroOpacity }}
          className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-28 pb-16 sm:px-6 lg:px-8"
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <motion.span
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF8F5] backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#C67D53]" />
              {t.hero.eyebrow}
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 font-serif text-4xl leading-[1.06] font-medium tracking-tight text-[#FAF8F5] sm:text-6xl lg:text-[66px]"
            >
              {t.hero.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#E7E2DA]/90 sm:text-lg"
            >
              {t.hero.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.46, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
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
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Ambient Video Toggle */}
        <button
          type="button"
          onClick={toggleVideo}
          aria-label={videoPlaying ? "Pause hero video" : "Play hero video"}
          className="absolute bottom-6 right-6 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#1C1917]/50 text-[#FAF8F5] backdrop-blur-md hover:bg-white/20 transition-colors cursor-pointer"
        >
          {videoPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </button>

        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#FAF8F5]/75">
          <span>{t.hero.scrollHint}</span>
          <ArrowDown className="h-4 w-4 animate-bounce text-[#C67D53]" />
        </div>
      </section>

      {/* Infinite Materials Marquee */}
      <MaterialMarquee />

      {/* Dynamic Promo Campaign Banner (Controlled from Admin Studio) */}
      <PromoBannerSection />

      {/* Catalog Section with Animated Category Tabs */}
      <section
        id="collections"
        className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5 }}
          className="flex flex-col gap-6 border-b border-[#E7E2DA] pb-8"
        >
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

            <div className="flex items-center gap-4">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#78716C]">
                {t.store.showing}{" "}
                <span className="font-semibold text-[#1C1917]">
                  {mounted ? featuredProducts.length : 8}
                </span>{" "}
                {t.store.pieces}
              </p>
              <Link
                href="/collections/all"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C67D53] hover:underline"
              >
                {locale === "es"
                  ? `Ver catálogo completo (${mounted ? products.filter((p) => p.active).length : 24}) →`
                  : `View full catalog (${mounted ? products.filter((p) => p.active).length : 24}) →`}
              </Link>
            </div>
          </div>

          <CategoryTabs />
        </motion.div>

        {/* Independent Category Showcase Cards */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {categoryShowcase.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#E7E2DA] bg-[#1C1917]"
            >
              <Image
                src={cat.image}
                alt={localize(cat.name)}
                fill
                sizes="(max-width: 640px) 50vw, 15vw"
                className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/85 via-transparent to-transparent" />
              <div className="absolute inset-x-3 bottom-3 text-[#FAF8F5]">
                <p className="font-serif text-sm font-medium leading-tight">
                  {localize(cat.name)}
                </p>
                <p className="text-[10px] text-[#E7E2DA]/80">
                  {cat.count} {t.store.pieces}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Curated Featured Pieces Grid */}
        <div
          id="new-arrivals"
          className="mt-10 grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4"
        >
          {featuredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link href="/collections/all">
            <Button variant="outline" size="lg">
              {locale === "es"
                ? `Explorar todas las piezas (${mounted ? products.filter((p) => p.active).length : 24})`
                : `Explore all pieces (${mounted ? products.filter((p) => p.active).length : 24})`}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Shop the Room Interactive Scene */}
      <ShopTheRoom />

      {/* Editorial Value Pillars */}
      <section className="bg-[#F3EFE9]/85">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-16 sm:grid-cols-3 sm:px-6 sm:py-24 lg:px-8"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1C1917] text-[#FAF8F5]">
              <Award className="h-5 w-5 text-[#C67D53]" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-medium text-[#1C1917]">
                {locale === "es"
                  ? "Materiales Certificados"
                  : "Certified Noble Materials"}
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
                {locale === "es"
                  ? "Entrega White-Glove"
                  : "White-Glove Delivery"}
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
                {locale === "es"
                  ? "Garantía Estructural 5 Años"
                  : "5-Year Structural Warranty"}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#78716C]">
                {locale === "es"
                  ? "Respaldo total en ensambles de madera maciza, herrajes y tapicería."
                  : "Full coverage across solid wood joinery, hardware, and upholstery."}
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
