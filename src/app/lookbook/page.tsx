"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ShoppingBag, Sparkles, Eye } from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { formatPrice } from "@/lib/utils";

const LOOKBOOK_SPACES = [
  {
    id: "lb-living",
    title: { es: "Santuario Valencia", en: "Valencia Living Sanctuary" },
    subtitle: {
      es: "Lino belga lavado, travertino romano y luz cálida en latón envejecido.",
      en: "Stone-washed Belgian linen, Roman travertine, and warm aged-brass lighting.",
    },
    heroImage:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=85",
    productIds: ["prod-01", "prod-03", "prod-18", "prod-23"],
  },
  {
    id: "lb-dining",
    title: { es: "Comedor Oslo & Alabastro", en: "Oslo Oak & Alabaster Dining" },
    subtitle: {
      es: "Roble europeo macizo para reunir a ocho comensales bajo luz translúcida.",
      en: "Solid European oak crafted for eight guests beneath translucent alabaster.",
    },
    heroImage:
      "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1600&q=85",
    productIds: ["prod-05", "prod-06", "prod-19"],
  },
  {
    id: "lb-bedroom",
    title: { es: "Suite Kyoto Nogal", en: "Kyoto Walnut Suite" },
    subtitle: {
      es: "Proporciones bajas de inspiración japonesa con mármol Carrara satinado.",
      en: "Japanese-inspired low proportions paired with honed Carrara marble.",
    },
    heroImage:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1600&q=85",
    productIds: ["prod-09", "prod-10", "prod-22"],
  },
];

export default function LookbookPage() {
  const { locale, t, localize } = useTranslation();
  const products = useCatalogStore((s) => s.products);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);
  const openQuickView = useUIStore((s) => s.openQuickView);

  const handleAddRoom = (productIds: string[]) => {
    let added = 0;
    for (const pid of productIds) {
      const prod = products.find((p) => p.id === pid && p.active);
      if (prod && prod.variants[0]) {
        addItem(prod.id, prod.variants[0].id, 1);
        added++;
      }
    }
    if (added > 0) {
      toast.success(
        locale === "es"
          ? `${added} piezas del ambiente agregadas a tu bolsa`
          : `${added} room pieces added to your bag`
      );
      openCart();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-32 pb-20 sm:px-6 lg:px-8 space-y-20">
        <div className="border-b border-[#E7E2DA] pb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#78716C] hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.admin.backToStore}
          </Link>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
                <Sparkles className="h-3.5 w-3.5" />
                LOOKBOOK 2026
              </p>
              <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1C1917]">
                {locale === "es"
                  ? "Ambientes Curados por el Estudio"
                  : "Studio-Curated Interiors"}
              </h1>
            </div>
            <p className="max-w-md text-sm text-[#78716C]">
              {locale === "es"
                ? "Explora combinaciones completas listas para habitar y agrégalas en un clic."
                : "Explore complete living compositions and add individual pieces or the entire room."}
            </p>
          </div>
        </div>

        {LOOKBOOK_SPACES.map((space, idx) => {
          const spaceProducts = space.productIds
            .map((id) => products.find((p) => p.id === id))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));
          const bundleTotal = spaceProducts.reduce((s, p) => s + p.price, 0);

          return (
            <motion.section
              key={space.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center"
            >
              <div
                className={`relative aspect-[16/11] w-full overflow-hidden rounded-3xl border border-[#E7E2DA] lg:col-span-7 ${
                  idx % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <Image
                  src={space.heroImage}
                  alt={localize(space.title)}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
              </div>

              <div
                className={`space-y-5 lg:col-span-5 ${
                  idx % 2 === 1 ? "lg:order-1" : ""
                }`}
              >
                <h2 className="font-serif text-3xl font-medium text-[#1C1917]">
                  {localize(space.title)}
                </h2>
                <p className="text-sm leading-relaxed text-[#78716C]">
                  {localize(space.subtitle)}
                </p>

                <div className="space-y-2.5">
                  {spaceProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-3 rounded-2xl border border-[#E7E2DA] bg-white p-2.5"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                        <Image
                          src={p.images[0]}
                          alt={localize(p.name)}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/product/${p.slug}`}
                          className="truncate block text-sm font-medium text-[#1C1917] hover:text-[#C67D53]"
                        >
                          {localize(p.name)}
                        </Link>
                        <p className="text-xs font-semibold text-[#C67D53]">
                          {formatPrice(p.price, locale)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openQuickView(p.id)}
                        aria-label={t.store.quickView}
                        className="rounded-full p-2 text-[#78716C] hover:bg-[#F3EFE9] hover:text-[#1C1917] cursor-pointer"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <Button
                  variant="terracotta"
                  size="lg"
                  className="w-full"
                  onClick={() => handleAddRoom(space.productIds)}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {locale === "es"
                    ? `Agregar ambiente completo (${formatPrice(bundleTotal, locale)})`
                    : `Add Entire Room (${formatPrice(bundleTotal, locale)})`}
                </Button>
              </div>
            </motion.section>
          );
        })}
      </main>

      <Footer />
    </div>
  );
}
