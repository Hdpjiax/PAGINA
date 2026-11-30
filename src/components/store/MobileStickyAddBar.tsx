"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";
import { formatPrice } from "@/lib/utils";
import type { Product, ProductVariant } from "@/types";

interface MobileStickyAddBarProps {
  visible: boolean;
  product: Product;
  selectedVariant?: ProductVariant;
  stock: number;
  onAddToCart: () => void;
}

export function MobileStickyAddBar({
  visible,
  product,
  selectedVariant,
  stock,
  onAddToCart,
}: MobileStickyAddBarProps) {
  const { locale, t, localize } = useTranslation();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-0 inset-x-0 z-40 flex items-center justify-between gap-3 border-t border-[#E7E2DA] bg-[#FAF8F5]/95 px-4 py-3 backdrop-blur-md shadow-2xl md:hidden no-print"
        >
          <div className="min-w-0">
            <p className="truncate font-serif text-sm font-medium text-[#1C1917]">
              {localize(product.name)}
            </p>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#C67D53]">
                {formatPrice(product.price, locale)}
              </span>
              {selectedVariant && (
                <span className="inline-flex items-center gap-1 text-[#78716C]">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: selectedVariant.colorHex }}
                  />
                  {localize(selectedVariant.name)}
                </span>
              )}
            </div>
          </div>
          <Button
            variant="terracotta"
            size="sm"
            disabled={stock === 0}
            onClick={onAddToCart}
            className="shrink-0"
          >
            {t.store.addToCart}
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
