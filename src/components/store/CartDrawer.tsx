"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore, getCouponDiscountRate } from "@/store/useCartStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const { locale, t, localize } = useTranslation();
  const isCartOpen = useUIStore((s) => s.isCartOpen);
  const closeCart = useUIStore((s) => s.closeCart);

  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const applyCoupon = useCartStore((s) => s.applyCoupon);
  const removeCoupon = useCartStore((s) => s.removeCoupon);

  const products = useCatalogStore((s) => s.products);

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState(false);

  const resolvedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.id === item.variantId) ??
        product.variants[0];
      return {
        ...item,
        product,
        variant,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const discountRate = getCouponDiscountRate(couponCode);
  const discount = Math.round(subtotal * discountRate);
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 || afterDiscount >= 1200 ? 0 : 85;
  const total = afterDiscount + shipping;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const ok = applyCoupon(couponInput);
    setCouponError(!ok);
    if (ok) setCouponInput("");
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCart}
          className="fixed inset-0 z-50 bg-[#1C1917]/55 backdrop-blur-sm flex justify-end"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 35 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl border-l border-[#E7E2DA]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E7E2DA] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#C67D53]" />
                <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                  {t.cart.title}
                </h2>
                <span className="rounded-full bg-[#E7E2DA] px-2 py-0.5 text-xs font-semibold text-[#1C1917]">
                  {resolvedItems.reduce((s, i) => s + i.quantity, 0)}
                </span>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label={t.nav.close}
                className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA]/70 hover:text-[#1C1917] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {resolvedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F3EFE9] text-[#C67D53]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl text-[#1C1917]">
                    {t.cart.emptyTitle}
                  </h3>
                  <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#78716C]">
                    {t.cart.emptySubtitle}
                  </p>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={closeCart}
                    className="mt-6"
                  >
                    {t.cart.exploreBtn}
                  </Button>
                </div>
              ) : (
                <div className="space-y-5">
                  {resolvedItems.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex gap-4 border-b border-[#E7E2DA]/70 pb-5"
                    >
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                        <Image
                          src={item.variant?.image || item.product.images[0]}
                          alt={localize(item.product.name)}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              href={`/product/${item.product.slug}`}
                              onClick={closeCart}
                              className="font-serif text-sm font-medium text-[#1C1917] hover:text-[#C67D53] line-clamp-1"
                            >
                              {localize(item.product.name)}
                            </Link>
                            {item.variant && (
                              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#78716C]">
                                <span
                                  className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: item.variant.colorHex }}
                                />
                                {localize(item.variant.name)}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              removeItem(item.productId, item.variantId)
                            }
                            aria-label={t.cart.remove}
                            className="text-[#78716C] hover:text-rose-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex h-8 items-center rounded-full border border-[#E7E2DA] bg-white px-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.variantId,
                                  item.quantity - 1
                                )
                              }
                              className="p-1 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.variantId,
                                  item.quantity + 1
                                )
                              }
                              className="p-1 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#1C1917]">
                            {formatPrice(
                              item.product.price * item.quantity,
                              locale
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Summary */}
            {resolvedItems.length > 0 && (
              <div className="border-t border-[#E7E2DA] bg-[#F3EFE9]/70 px-6 py-5 space-y-4">
                {/* Coupon */}
                {couponCode ? (
                  <div className="flex items-center justify-between rounded-xl border border-[#C67D53]/40 bg-[#C67D53]/10 px-3 py-2 text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-[#A8643E]">
                      <Tag className="h-3.5 w-3.5" />
                      {t.cart.couponApplied}: {couponCode} (-
                      {Math.round(discountRate * 100)}%)
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value);
                          setCouponError(false);
                        }}
                        placeholder={t.cart.couponPlaceholder}
                        className="h-10 flex-1 rounded-full border border-[#E7E2DA] bg-white px-4 text-xs text-[#1C1917] placeholder:text-[#78716C] focus:border-[#C67D53] focus:outline-none"
                      />
                      <Button type="submit" variant="secondary" size="sm" className="h-10">
                        {t.cart.apply}
                      </Button>
                    </div>
                    {couponError && (
                      <p className="text-[11px] text-rose-600 pl-2">
                        {t.cart.couponInvalid}
                      </p>
                    )}
                  </form>
                )}

                {/* Totals */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#78716C]">
                    <span>{t.cart.subtotal}</span>
                    <span className="font-medium text-[#1C1917]">
                      {formatPrice(subtotal, locale)}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#C67D53]">
                      <span>{t.cart.discount}</span>
                      <span>-{formatPrice(discount, locale)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#78716C]">
                    <span>{t.cart.shipping}</span>
                    <span className="font-medium text-[#1C1917]">
                      {shipping === 0
                        ? t.cart.free
                        : formatPrice(shipping, locale)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E7E2DA] pt-2 text-base font-semibold text-[#1C1917]">
                    <span>{t.cart.total}</span>
                    <span>{formatPrice(total, locale)}</span>
                  </div>
                </div>

                <Link href="/checkout" onClick={closeCart} className="block">
                  <Button variant="primary" size="lg" className="w-full">
                    {t.cart.checkout}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
