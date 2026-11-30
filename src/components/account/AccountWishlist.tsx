"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/i18n/useTranslation";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

interface AccountWishlistProps {
  products: Product[];
}

export function AccountWishlist({ products }: AccountWishlistProps) {
  const { locale, t, localize } = useTranslation();
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);

  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-[#E7E2DA] bg-white p-12 text-center">
        <Heart className="mx-auto h-8 w-8 text-[#C67D53]" />
        <p className="mt-3 font-serif text-xl text-[#1C1917]">
          {locale === "es"
            ? "Tu lista de deseos está vacía."
            : "Your wishlist is empty."}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => {
        const img = product.images[0] || "";
        return (
          <div
            key={product.id}
            className="flex flex-col rounded-3xl border border-[#E7E2DA] bg-white p-3.5 shadow-sm"
          >
            <Link
              href={`/product/${product.slug}`}
              className="relative aspect-[4/4.5] w-full overflow-hidden rounded-2xl bg-[#E7E2DA]"
            >
              {img && (
                <Image
                  src={img}
                  alt={localize(product.name)}
                  fill
                  unoptimized={img.startsWith("data:")}
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-cover"
                />
              )}
            </Link>
            <div className="mt-3 flex-1">
              <p className="font-serif text-base font-medium text-[#1C1917] line-clamp-1">
                {localize(product.name)}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#C67D53]">
                {formatPrice(product.price, locale)}
              </p>
            </div>
            <div className="mt-4 flex gap-2">
              <Button
                variant="primary"
                size="sm"
                className="flex-1"
                onClick={() => {
                  const firstVar = product.variants[0]?.id ?? "";
                  addItem(product.id, firstVar, 1);
                  toast.success(
                    locale === "es" ? "Movido a tu bolsa" : "Moved to bag"
                  );
                  openCart();
                }}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                {t.account.moveToCart}
              </Button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E2DA] text-[#78716C] hover:text-rose-600 cursor-pointer"
                aria-label={t.admin.delete}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
