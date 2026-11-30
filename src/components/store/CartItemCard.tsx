"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Locale, LocalizedText, Product, ProductVariant } from "@/types";

interface CartItemCardProps {
  product: Product;
  variant?: ProductVariant;
  quantity: number;
  locale: Locale;
  currency: "USD" | "MXN";
  localize: (text: LocalizedText) => string;
  removeLabel: string;
  onCloseCart: () => void;
  onRemove: () => void;
  onDecrement: () => void;
  onIncrement: () => void;
}

export const CartItemCard = React.memo(function CartItemCard({
  product,
  variant,
  quantity,
  locale,
  currency,
  localize,
  removeLabel,
  onCloseCart,
  onRemove,
  onDecrement,
  onIncrement,
}: CartItemCardProps) {
  const img = variant?.image || product.images[0];
  const maxStock = variant?.stock ?? 99;

  return (
    <div className="flex gap-4 border-b border-[#E7E2DA]/70 pb-5">
      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
        <Image
          src={img}
          alt={localize(product.name)}
          fill
          unoptimized={img.startsWith("data:")}
          sizes="80px"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              href={`/product/${product.slug}`}
              onClick={onCloseCart}
              className="font-serif text-sm font-medium text-[#1C1917] hover:text-[#C67D53] line-clamp-1"
            >
              {localize(product.name)}
            </Link>
            {variant && (
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#78716C]">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: variant.colorHex }}
                />
                {localize(variant.name)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onRemove}
            aria-label={removeLabel}
            className="text-[#78716C] hover:text-rose-600 transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex h-8 items-center rounded-full border border-[#E7E2DA] bg-white px-1.5">
            <button
              type="button"
              onClick={onDecrement}
              className="p-1 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-6 text-center text-xs font-semibold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              disabled={quantity >= maxStock}
              onClick={onIncrement}
              className="p-1 text-[#78716C] hover:text-[#1C1917] disabled:opacity-30 cursor-pointer"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <span className="text-sm font-semibold text-[#1C1917] tabular-nums">
            {formatPrice(product.price * quantity, locale, currency)}
          </span>
        </div>
      </div>
    </div>
  );
});
