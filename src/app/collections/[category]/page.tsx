"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, SlidersHorizontal, RotateCcw, X } from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/Button";
import { useHydrated } from "@/hooks/useHydrated";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { cn, formatPrice } from "@/lib/utils";
import type { CategorySlug } from "@/types";

const MATERIAL_FILTERS = [
  { id: "oak", es: "Roble", en: "Oak" },
  { id: "linen", es: "Lino", en: "Linen" },
  { id: "travertine", es: "Travertino", en: "Travertine" },
  { id: "leather", es: "Piel / Cuero", en: "Leather" },
  { id: "brass", es: "Latón", en: "Brass" },
  { id: "walnut", es: "Nogal", en: "Walnut" },
];

type SortMode = "featured" | "price-asc" | "price-desc" | "rating";

export default function CollectionCategoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C67D53] border-t-transparent" />
        </div>
      }
    >
      <CollectionCategoryContent />
    </Suspense>
  );
}

function CollectionCategoryContent() {
  const params = useParams<{ category: string }>();
  const rawCategory = (params?.category as CategorySlug) || "all";

  const { locale, t, localize } = useTranslation();
  const mounted = useHydrated();
  const products = useCatalogStore((s) => s.products);
  const categories = useCatalogStore((s) => s.categories);

  const [maxPrice, setMaxPrice] = useState(2500);
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>("featured");

  const visibleCategories = useMemo(
    () =>
      [...categories]
        .filter((c) => c.visible)
        .sort((a, b) => a.order - b.order),
    [categories]
  );

  const activeCategoryObj =
    visibleCategories.find((c) => c.slug === rawCategory) ??
    visibleCategories[0];

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => p.active);

    if (rawCategory !== "all") {
      list = list.filter((p) => p.category === rawCategory);
    }

    list = list.filter((p) => p.price <= maxPrice);

    if (onSaleOnly) {
      list = list.filter(
        (p) => p.compareAtPrice && p.compareAtPrice > p.price
      );
    }

    if (selectedMaterial) {
      const matObj = MATERIAL_FILTERS.find((m) => m.id === selectedMaterial);
      if (matObj) {
        const kwEs = matObj.es.toLowerCase().split(" / ")[0];
        const kwEn = matObj.en.toLowerCase();
        list = list.filter(
          (p) =>
            p.materials.es.toLowerCase().includes(kwEs) ||
            p.materials.en.toLowerCase().includes(kwEn)
        );
      }
    }

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else {
      list = [...list].sort(
        (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured))
      );
    }

    return list;
  }, [products, rawCategory, maxPrice, onSaleOnly, selectedMaterial, sortBy]);

  const resetFilters = () => {
    setMaxPrice(2500);
    setSelectedMaterial(null);
    setOnSaleOnly(false);
    setSortBy("featured");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-32 pb-20 sm:px-6 lg:px-8">
        {/* Editorial Category Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="border-b border-[#E7E2DA] pb-8"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#78716C] hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.admin.backToStore}
          </Link>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
                {t.nav.collections}
              </p>
              <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1C1917]">
                {activeCategoryObj
                  ? localize(activeCategoryObj.name)
                  : t.categories.all}
              </h1>
            </div>

            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#78716C]">
              {t.store.showing}{" "}
              <span className="font-semibold text-[#1C1917]">
                {mounted ? filteredProducts.length : 0}
              </span>{" "}
              {t.store.pieces}
            </p>
          </div>

          {/* Category Switcher Pills */}
          <div className="mt-6 overflow-x-auto pb-1">
            <div className="inline-flex min-w-max items-center gap-1.5 rounded-full border border-[#E7E2DA] bg-[#F3EFE9]/80 p-1.5">
              {visibleCategories.map((cat) => {
                const active = cat.slug === rawCategory;
                return (
                  <Link
                    key={cat.id}
                    href={`/collections/${cat.slug}`}
                    className={cn(
                      "relative z-10 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors",
                      active
                        ? "text-[#FAF8F5]"
                        : "text-[#78716C] hover:text-[#1C1917]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="collection-route-pill"
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 -z-10 rounded-full bg-[#1C1917]"
                      />
                    )}
                    {localize(cat.name)}
                  </Link>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Sidebar Filters + Grid */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <aside className="lg:col-span-3 space-y-6">
            <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 space-y-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-3">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#C67D53]" />
                  {locale === "es" ? "Filtros" : "Filters"}
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-[11px] text-[#78716C] hover:text-[#C67D53] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  {locale === "es" ? "Limpiar" : "Reset"}
                </button>
              </div>

              {/* Sort */}
              <div>
                <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                  {locale === "es" ? "Ordenar por" : "Sort by"}
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortMode)}
                  className="mt-2 h-10 w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-xs font-medium text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
                >
                  <option value="featured">
                    {locale === "es" ? "Destacados" : "Featured"}
                  </option>
                  <option value="price-asc">
                    {locale === "es"
                      ? "Precio: Menor a Mayor"
                      : "Price: Low to High"}
                  </option>
                  <option value="price-desc">
                    {locale === "es"
                      ? "Precio: Mayor a Menor"
                      : "Price: High to Low"}
                  </option>
                  <option value="rating">
                    {locale === "es" ? "Mejor Calificados" : "Top Rated"}
                  </option>
                </select>
              </div>

              {/* Price Range */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                  <span>{locale === "es" ? "Precio máximo" : "Max Price"}</span>
                  <span className="text-[#1C1917]">
                    {formatPrice(maxPrice, locale)}
                  </span>
                </div>
                <input
                  type="range"
                  min={200}
                  max={2500}
                  step={50}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="mt-3 w-full accent-[#C67D53] cursor-pointer"
                />
              </div>

              {/* Materials */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                  {t.store.materials}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {MATERIAL_FILTERS.map((mat) => {
                    const active = selectedMaterial === mat.id;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() =>
                          setSelectedMaterial(active ? null : mat.id)
                        }
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                          active
                            ? "border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]"
                            : "border-[#E7E2DA] bg-[#FAF8F5] text-[#1C1917] hover:border-[#C67D53]"
                        )}
                      >
                        {mat[locale]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Discount Toggle */}
              <label className="flex items-center justify-between pt-2 border-t border-[#E7E2DA] cursor-pointer">
                <span className="text-xs font-medium text-[#1C1917]">
                  {locale === "es" ? "Solo con descuento" : "On Sale Only"}
                </span>
                <input
                  type="checkbox"
                  checked={onSaleOnly}
                  onChange={(e) => setOnSaleOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#C67D53] rounded cursor-pointer"
                />
              </label>
            </div>
          </aside>

          <div className="lg:col-span-9 space-y-5">
            {/* Active Filter Chips */}
            {(maxPrice < 2500 || selectedMaterial || onSaleOnly) && (
              <div className="flex flex-wrap items-center gap-2">
                {maxPrice < 2500 && (
                  <button
                    type="button"
                    onClick={() => setMaxPrice(2500)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-3 py-1 text-xs font-medium text-[#FAF8F5] cursor-pointer"
                  >
                    ≤ {formatPrice(maxPrice, locale)}
                    <X className="h-3 w-3" />
                  </button>
                )}
                {selectedMaterial && (
                  <button
                    type="button"
                    onClick={() => setSelectedMaterial(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#C67D53] px-3 py-1 text-xs font-medium text-[#FAF8F5] cursor-pointer"
                  >
                    {
                      MATERIAL_FILTERS.find((m) => m.id === selectedMaterial)?.[
                        locale
                      ]
                    }
                    <X className="h-3 w-3" />
                  </button>
                )}
                {onSaleOnly && (
                  <button
                    type="button"
                    onClick={() => setOnSaleOnly(false)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#E7E2DA] px-3 py-1 text-xs font-medium text-[#1C1917] cursor-pointer"
                  >
                    {locale === "es" ? "En oferta" : "On sale"}
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="rounded-3xl border border-[#E7E2DA] bg-white p-14 text-center">
                <p className="font-serif text-xl text-[#1C1917]">
                  {t.nav.searchNoResults}
                </p>
                <Button
                  variant="outline"
                  size="md"
                  onClick={resetFilters}
                  className="mt-5"
                >
                  {locale === "es" ? "Restablecer filtros" : "Reset filters"}
                </Button>
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-6 sm:gap-y-10 xl:grid-cols-3"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product, idx) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={idx}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
