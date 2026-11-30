"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";
import { formatPrice } from "@/lib/utils";
import type { Product, ProductVariant } from "@/types";

interface ResolvedCartItem {
  productId: string;
  variantId: string;
  quantity: number;
  product: Product;
  variant?: ProductVariant;
}

interface OrderSummaryCardProps {
  items: ResolvedCartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode: string | null;
  isProcessing: boolean;
  clientSecretReady?: boolean;
  /** Override the display currency (USD | MXN). Falls back to locale store value. */
  currency?: "USD" | "MXN";
}

export function OrderSummaryCard({
  items,
  subtotal,
  discount,
  shipping,
  total,
  couponCode,
  isProcessing,
  clientSecretReady = true,
  currency: currencyProp,
}: OrderSummaryCardProps) {
  const { locale, currency: localeCurrency, t, localize } = useTranslation();
  // Use explicit prop when provided (checkout switches USD⇔MXN independently)
  const currency = currencyProp ?? localeCurrency;

  return (
    <div className="sticky top-28 w-full min-w-0 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_12px_40px_-16px_rgba(28,25,23,0.1)]">
      <h2 className="font-serif text-xl font-medium text-[#1C1917]">
        {t.checkout.summaryTitle}
      </h2>

      <div className="mt-5 space-y-4 max-h-72 overflow-y-auto pr-1">
        {items.map((item) => {
          const img = item.variant?.image || item.product.images[0];
          return (
            <div
              key={`${item.productId}-${item.variantId}`}
              className="flex items-center gap-3"
            >
              <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                <Image
                  src={img}
                  alt={localize(item.product.name)}
                  fill
                  unoptimized={img.startsWith("data:")}
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#1C1917]">
                  {localize(item.product.name)}
                </p>
                <p className="text-xs text-[#78716C]">
                  {item.variant ? localize(item.variant.name) : ""} ×{" "}
                  {item.quantity}
                </p>
              </div>
              <span className="text-sm font-semibold text-[#1C1917] tabular-nums">
                {formatPrice(item.product.price * item.quantity, locale, currency)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-6 space-y-2 border-t border-[#E7E2DA] pt-4 text-xs tabular-nums">
        <div className="flex justify-between text-[#78716C]">
          <span>{t.cart.subtotal}</span>
          <span className="font-medium text-[#1C1917]">
            {formatPrice(subtotal, locale, currency)}
          </span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-[#C67D53]">
            <span>
              {t.cart.discount} ({couponCode})
            </span>
            <span>-{formatPrice(discount, locale, currency)}</span>
          </div>
        )}
        <div className="flex justify-between text-[#78716C]">
          <span>{t.cart.shipping}</span>
          <span className="font-medium text-[#1C1917]">
            {shipping === 0 ? t.cart.free : formatPrice(shipping, locale, currency)}
          </span>
        </div>
        <div className="flex justify-between border-t border-[#E7E2DA] pt-3 text-lg font-semibold text-[#1C1917] tabular-nums">
          <span>{t.cart.total}</span>
          <span>{formatPrice(total, locale, currency)}</span>
        </div>
      </div>

      <Button
        type="submit"
        variant="terracotta"
        size="lg"
        isLoading={isProcessing}
        disabled={!clientSecretReady || isProcessing}
        className="mt-6 w-full"
      >
        <Lock className="h-4 w-4" />
        {isProcessing
          ? locale === "es"
            ? "Procesando pago..."
            : "Processing payment..."
          : !clientSecretReady
          ? locale === "es"
            ? "Preparando pago..."
            : "Preparing payment..."
          : t.checkout.placeOrder}
      </Button>

      <p className="mt-3 text-center text-[11px] leading-relaxed text-[#78716C]">
        {t.checkout.legalPrefix}{" "}
        <Link href="/terms" className="underline hover:text-[#1C1917]">
          {t.footer.terms}
        </Link>{" "}
        {t.checkout.and}{" "}
        <Link href="/privacy" className="underline hover:text-[#1C1917]">
          {t.footer.privacy}
        </Link>
        .
      </p>
    </div>
  );
}
