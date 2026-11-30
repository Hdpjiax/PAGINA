"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Eye, Heart, Star, ArrowLeftRight } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { useTranslation } from "@/i18n/useTranslation";
import { useUIStore } from "@/store/useUIStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCompareStore } from "@/store/useCompareStore";
import { Badge } from "@/components/ui/Badge";
import { MaterialSwatch } from "@/components/ui/MaterialSwatch";
import { cn, formatPrice } from "@/lib/utils";
import { useHydrated } from "@/hooks/useHydrated";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { locale, currency, t, localize } = useTranslation();
  const mounted = useHydrated();
  const openQuickView = useUIStore((s) => s.openQuickView);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const rawIsWishlisted = useWishlistStore((s) => s.isWishlisted(product.id));
  const isWishlisted = mounted && rawIsWishlisted;
  const compareIds = useCompareStore((s) => s.productIds);
  const toggleCompare = useCompareStore((s) => s.toggleCompare);
  const isCompared = mounted && compareIds.includes(product.id);

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const FALLBACK_IMG =
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85";
  const primaryImage = imgError
    ? FALLBACK_IMG
    : selectedVariant?.image || product.images[0] || FALLBACK_IMG;
  const secondaryImage = imgError
    ? FALLBACK_IMG
    : product.images.find((img) => img !== primaryImage) || primaryImage;

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : null;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.4,
        delay: Math.min(index * 0.04, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group flex flex-col"
    >
      {/* Image Frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#E7E2DA]/55">
        <Link
          href={`/product/${product.slug}`}
          className="block h-full w-full relative"
        >
          <Image
            src={primaryImage}
            alt={localize(product.name)}
            fill
            unoptimized={primaryImage.startsWith("data:")}
            onError={() => setImgError(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={cn(
              "object-cover transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]",
              isHovered && secondaryImage !== primaryImage
                ? "opacity-0"
                : "opacity-100"
            )}
          />
          {secondaryImage !== primaryImage && (
            <Image
              src={secondaryImage}
              alt={`${localize(product.name)} - detail`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className={cn(
                "object-cover transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]",
                isHovered ? "opacity-100" : "opacity-0"
              )}
            />
          )}
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && <Badge variant="new">{t.store.newBadge}</Badge>}
          {discountPct && <Badge variant="sale">-{discountPct}%</Badge>}
        </div>

        {/* Wishlist & Compare Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={() => toggleWishlist(product.id)}
            aria-label={t.nav.wishlist}
            suppressHydrationWarning
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer shadow-sm",
              isWishlisted
                ? "bg-[#C67D53] text-[#FAF8F5]"
                : "bg-[#FAF8F5]/85 text-[#1C1917] hover:bg-white"
            )}
          >
            <Heart
              suppressHydrationWarning
              className={cn("h-4 w-4", isWishlisted && "fill-current")}
            />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={() => {
              const res = toggleCompare(product.id);
              if (res === "max") {
                toast.info(t.components.compare.maxReached);
              } else if (res === "added") {
                toast.success(t.components.compare.added);
              }
            }}
            aria-label={t.components.compare.add}
            title={t.components.compare.add}
            suppressHydrationWarning
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition-colors cursor-pointer shadow-sm",
              isCompared
                ? "bg-[#1C1917] text-[#FAF8F5]"
                : "bg-[#FAF8F5]/85 text-[#1C1917] hover:bg-white"
            )}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </motion.button>
        </div>

        {/* Floating Quick View Button */}
        <div className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3 flex justify-center transition-all duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
          <button
            type="button"
            onClick={() => openQuickView(product.id)}
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#FAF8F5]/95 px-2.5 py-1.5 sm:px-4 sm:py-2.5 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#1C1917] shadow-lg backdrop-blur-md transition-colors hover:bg-[#1C1917] hover:text-[#FAF8F5] cursor-pointer"
          >
            <Eye className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            {t.store.quickView}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="mt-2.5 sm:mt-3.5 flex flex-col gap-1">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-0.5 sm:gap-2">
          <Link
            href={`/product/${product.slug}`}
            className="font-serif text-sm sm:text-base font-medium leading-snug text-[#1C1917] transition-colors hover:text-[#C67D53] line-clamp-1"
          >
            {localize(product.name)}
          </Link>
          <div className="flex shrink-0 items-baseline gap-1.5 text-xs sm:text-sm tabular-nums">
            <span className="font-semibold text-[#1C1917]">
              {formatPrice(product.price, locale, currency)}
            </span>
            {product.compareAtPrice && (
              <span className="text-[11px] text-[#78716C] line-through">
                {formatPrice(product.compareAtPrice, locale, currency)}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-[#78716C]">
            {t.categories[product.category]}
          </span>
          <span className="inline-flex items-center gap-1 text-xs text-[#78716C]">
            <Star className="h-3 w-3 fill-[#C67D53] text-[#C67D53]" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        {/* Real-time Textured Swatches */}
        {product.variants.length > 0 && (
          <div className="mt-1.5 flex items-center gap-2">
            {product.variants.map((variant) => (
              <MaterialSwatch
                key={variant.id}
                colorHex={variant.colorHex}
                label={localize(variant.name)}
                active={variant.id === selectedVariant?.id}
                onClick={() => {
                  setSelectedVariantId(variant.id);
                  setImgError(false);
                }}
                size="sm"
              />
            ))}
          </div>
        )}
      </div>
    </motion.article>
  );
}
