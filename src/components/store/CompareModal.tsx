"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeftRight, Star, X, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCompareStore } from "@/store/useCompareStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useTranslation } from "@/i18n/useTranslation";
import { useHydrated } from "@/hooks/useHydrated";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";

export function CompareModal() {
  const { locale, t, localize } = useTranslation();
  const mounted = useHydrated();
  const productIds = useCompareStore((s) => s.productIds);
  const isCompareOpen = useCompareStore((s) => s.isCompareOpen);
  const openCompare = useCompareStore((s) => s.openCompare);
  const closeCompare = useCompareStore((s) => s.closeCompare);
  const toggleCompare = useCompareStore((s) => s.toggleCompare);
  const clearCompare = useCompareStore((s) => s.clearCompare);

  const products = useCatalogStore((s) => s.products);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);

  if (!mounted) return null;

  const compared = productIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      {/* Floating Compare Pill */}
      <AnimatePresence>
        {compared.length > 0 && !isCompareOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            className="fixed bottom-5 left-5 z-40 no-print"
          >
            <button
              type="button"
              onClick={openCompare}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#1C1917] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] shadow-2xl border border-[#C67D53]/60 hover:bg-[#C67D53] transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-[#C67D53]" />
              <span>{t.components.compare.openBtn}</span>
              <span className="rounded-full bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-bold text-[#1C1917]">
                {compared.length}/3
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comparison Modal */}
      <AnimatePresence>
        {isCompareOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCompare}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-[#E7E2DA] bg-[#FAF8F5] p-6 sm:p-8 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-4">
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                    {t.components.compare.title}
                  </h2>
                  <p className="text-xs text-[#78716C]">
                    {t.components.compare.subtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {compared.length > 0 && (
                    <Button variant="ghost" size="sm" onClick={clearCompare}>
                      {t.components.compare.clear}
                    </Button>
                  )}
                  <button
                    type="button"
                    aria-label={t.nav.close}
                    onClick={closeCompare}
                    className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {compared.length === 0 ? (
                <p className="py-12 text-center text-sm text-[#78716C]">
                  {t.components.compare.empty}
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                  {compared.map((item) => {
                    const img = item.images[0] || "";
                    return (
                      <div
                        key={item.id}
                        className="relative flex flex-col rounded-2xl border border-[#E7E2DA] bg-white p-4"
                      >
                        <button
                          type="button"
                          onClick={() => toggleCompare(item.id)}
                          aria-label={t.nav.close}
                          className="absolute top-3 right-3 z-10 rounded-full bg-[#FAF8F5] p-1.5 text-[#78716C] hover:text-rose-600 shadow cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>

                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeCompare}
                          className="relative aspect-[4/3.5] w-full overflow-hidden rounded-xl bg-[#E7E2DA]"
                        >
                          {img && (
                            <Image
                              src={img}
                              alt={localize(item.name)}
                              fill
                              unoptimized={img.startsWith("data:")}
                              sizes="300px"
                              className="object-cover"
                            />
                          )}
                        </Link>

                        <h3 className="mt-3 font-serif text-lg font-medium text-[#1C1917] line-clamp-1">
                          {localize(item.name)}
                        </h3>

                        <div className="mt-4 space-y-2.5 text-xs border-t border-[#E7E2DA]/70 pt-3">
                          <div className="flex justify-between">
                            <span className="text-[#78716C]">
                              {t.components.compare.price}
                            </span>
                            <span className="font-semibold text-[#1C1917]">
                              {formatPrice(item.price, locale)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#78716C]">
                              {t.components.compare.dimensions}
                            </span>
                            <span className="font-mono text-[#1C1917]">
                              {item.dimensions.heightCm}×{item.dimensions.widthCm}×
                              {item.dimensions.depthCm} cm
                            </span>
                          </div>
                          <div>
                            <span className="text-[#78716C] block">
                              {t.components.compare.materials}
                            </span>
                            <span className="font-medium text-[#1C1917]">
                              {localize(item.materials)}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-[#78716C]">
                              {t.components.compare.rating}
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#1C1917]">
                              <Star className="h-3.5 w-3.5 fill-[#C67D53] text-[#C67D53]" />
                              {item.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>

                        <Button
                          variant="primary"
                          size="sm"
                          className="mt-4 w-full"
                          onClick={() => {
                            const firstVar = item.variants[0]?.id ?? "";
                            addItem(item.id, firstVar, 1);
                            toast.success(t.store.addedToCart);
                            closeCompare();
                            openCart();
                          }}
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          {t.store.addToCart}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
