"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Heart,
  Ruler,
  Layers,
  Star,
  Check,
  Minus,
  Plus,
  ArrowUpRight,
  ZoomIn,
} from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn, formatPrice } from "@/lib/utils";

export function QuickViewModal() {
  const { locale, t, localize } = useTranslation();
  const quickViewProductId = useUIStore((s) => s.quickViewProductId);
  const closeQuickView = useUIStore((s) => s.closeQuickView);
  const openCart = useUIStore((s) => s.openCart);
  const products = useCatalogStore((s) => s.products);
  const addItem = useCartStore((s) => s.addItem);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const wishlistIds = useWishlistStore((s) => s.productIds);

  const product = products.find((p) => p.id === quickViewProductId) ?? null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && quickViewProductId) closeQuickView();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quickViewProductId, closeQuickView]);

  if (!product) return null;

  return (
    <QuickViewContent
      key={product.id}
      product={product}
      onClose={closeQuickView}
      onOpenCart={openCart}
      addItem={addItem}
      toggleWishlist={toggleWishlist}
      isWishlisted={wishlistIds.includes(product.id)}
      locale={locale}
      t={t}
      localize={localize}
    />
  );
}

interface QuickViewContentProps {
  product: NonNullable<ReturnType<typeof useCatalogStore.getState>["products"][number]>;
  onClose: () => void;
  onOpenCart: () => void;
  addItem: (productId: string, variantId: string, quantity?: number) => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: boolean;
  locale: ReturnType<typeof useTranslation>["locale"];
  t: ReturnType<typeof useTranslation>["t"];
  localize: ReturnType<typeof useTranslation>["localize"];
}

function QuickViewContent({
  product,
  onClose: closeQuickView,
  onOpenCart: openCart,
  addItem,
  toggleWishlist,
  isWishlisted,
  locale,
  t,
  localize,
}: QuickViewContentProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0]?.id ?? ""
  );
  const [activeImage, setActiveImage] = useState<string>(
    product.variants[0]?.image || product.images[0] || ""
  );
  const [quantity, setQuantity] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const gallery = Array.from(
    new Set([
      ...(selectedVariant?.image ? [selectedVariant.image] : []),
      ...product.images,
    ])
  );

  const stock = selectedVariant?.stock ?? 10;

  const handleAddToCart = () => {
    if (!selectedVariant) return;
    addItem(product.id, selectedVariant.id, quantity);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      closeQuickView();
      openCart();
    }, 650);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeQuickView}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-3 sm:p-6 backdrop-blur-sm"
      >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl border border-[#E7E2DA] bg-[#FAF8F5] shadow-2xl md:grid-cols-12 md:overflow-hidden"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={closeQuickView}
              aria-label={t.nav.close}
              className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF8F5]/90 text-[#1C1917] shadow-sm backdrop-blur-md transition-colors hover:bg-[#1C1917] hover:text-[#FAF8F5] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left: Interactive Gallery with Zoom */}
            <div className="flex flex-col gap-3 bg-[#F3EFE9] p-4 sm:p-6 md:col-span-6">
              <div
                onClick={() => setZoomed((z) => !z)}
                className="relative aspect-[4/4.3] w-full overflow-hidden rounded-2xl bg-[#E7E2DA] cursor-zoom-in"
              >
                <Image
                  src={activeImage || product.images[0]}
                  alt={localize(product.name)}
                  fill
                  sizes="(max-width: 768px) 100vw, 450px"
                  className={cn(
                    "object-cover transition-transform duration-500 ease-out",
                    zoomed ? "scale-150 cursor-zoom-out" : "scale-100"
                  )}
                />
                <span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-[#1C1917]/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-[#FAF8F5] backdrop-blur-sm">
                  <ZoomIn className="h-3 w-3" />
                  {zoomed ? "1.5x" : "Zoom"}
                </span>
              </div>

              {/* Thumbnails */}
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {gallery.map((imgUrl) => {
                  const active = imgUrl === activeImage;
                  return (
                    <button
                      key={imgUrl}
                      type="button"
                      onClick={() => {
                        setActiveImage(imgUrl);
                        setZoomed(false);
                      }}
                      className={cn(
                        "relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer",
                        active
                          ? "border-[#C67D53] scale-[1.03]"
                          : "border-transparent opacity-70 hover:opacity-100"
                      )}
                    >
                      <Image
                        src={imgUrl}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Specs, Variants & CTA */}
            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6 md:overflow-y-auto">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="terracotta">
                    {t.categories[product.category]}
                  </Badge>
                  <Badge variant={stock <= 4 ? "warning" : "success"}>
                    {stock === 0
                      ? t.store.outOfStock
                      : stock <= 4
                        ? `${t.store.lowStock} (${stock})`
                        : `${t.store.inStock} (${stock})`}
                  </Badge>
                </div>

                <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-medium text-[#1C1917] leading-tight">
                  {localize(product.name)}
                </h2>

                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-semibold text-[#1C1917]">
                      {formatPrice(product.price, locale)}
                    </span>
                    {product.compareAtPrice && (
                      <span className="text-sm text-[#78716C] line-through">
                        {formatPrice(product.compareAtPrice, locale)}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-xs text-[#78716C]">
                    <Star className="h-3.5 w-3.5 fill-[#C67D53] text-[#C67D53]" />
                    <span className="font-semibold text-[#1C1917]">
                      {product.rating.toFixed(1)}
                    </span>
                    <span>
                      ({product.reviewCount} {t.store.reviews})
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#78716C]">
                  {localize(product.description)}
                </p>

                {/* Dimensions & Materials */}
                <div className="mt-5 grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E7E2DA] bg-white/70 p-4 text-xs">
                  <div className="flex items-center gap-2.5 text-[#1C1917]">
                    <Ruler className="h-4 w-4 text-[#C67D53] shrink-0" />
                    <span className="font-semibold uppercase tracking-wider text-[#78716C]">
                      {t.store.dimensions}:
                    </span>
                    <span>
                      {product.dimensions.heightCm} × {product.dimensions.widthCm} ×{" "}
                      {product.dimensions.depthCm} cm
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[#1C1917]">
                    <Layers className="h-4 w-4 text-[#C67D53] shrink-0" />
                    <span className="font-semibold uppercase tracking-wider text-[#78716C]">
                      {t.store.materials}:
                    </span>
                    <span className="line-clamp-1">
                      {localize(product.materials)}
                    </span>
                  </div>
                </div>

                {/* Variant Selector */}
                {product.variants.length > 0 && (
                  <div className="mt-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                      {t.store.selectFinish}:{" "}
                      <span className="text-[#1C1917]">
                        {selectedVariant ? localize(selectedVariant.name) : ""}
                      </span>
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2.5">
                      {product.variants.map((variant) => {
                        const active = variant.id === selectedVariant?.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => {
                              setSelectedVariantId(variant.id);
                              setActiveImage(variant.image);
                            }}
                            className={cn(
                              "flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                              active
                                ? "border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]"
                                : "border-[#E7E2DA] bg-white text-[#1C1917] hover:border-[#1C1917]/40"
                            )}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: variant.colorHex }}
                            />
                            {localize(variant.name)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="mt-7 flex flex-col gap-3 border-t border-[#E7E2DA] pt-5">
                <div className="flex items-center gap-3">
                  {/* Quantity */}
                  <div className="flex h-11 items-center rounded-full border border-[#E7E2DA] bg-white px-2">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="p-2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                      className="p-2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Add to Cart */}
                  <Button
                    variant={addedFeedback ? "terracotta" : "primary"}
                    size="md"
                    disabled={stock === 0}
                    onClick={handleAddToCart}
                    className="flex-1"
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="h-4 w-4" />
                        {t.store.addedToCart}
                      </>
                    ) : (
                      t.store.addToCart
                    )}
                  </Button>

                  {/* Wishlist */}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={t.nav.wishlist}
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer",
                      isWishlisted
                        ? "border-[#C67D53] bg-[#C67D53] text-[#FAF8F5]"
                        : "border-[#E7E2DA] bg-white text-[#1C1917] hover:border-[#1C1917]"
                    )}
                  >
                    <Heart
                      className={cn("h-4 w-4", isWishlisted && "fill-current")}
                    />
                  </button>
                </div>

                <Link
                  href={`/product/${product.slug}`}
                  onClick={closeQuickView}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#78716C] hover:text-[#C67D53] transition-colors pt-1"
                >
                  {t.store.viewDetails}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
    </AnimatePresence>
  );
}
