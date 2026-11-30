"use client";

import React from "react";
import { ProductCard } from "@/components/store/ProductCard";
import { useRecentlyViewedStore } from "@/store/useRecentlyViewedStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useTranslation } from "@/i18n/useTranslation";
import { useHydrated } from "@/hooks/useHydrated";

interface RecentlyViewedSectionProps {
  excludeProductId?: string;
}

export function RecentlyViewedSection({
  excludeProductId,
}: RecentlyViewedSectionProps) {
  const { locale } = useTranslation();
  const mounted = useHydrated();
  const productIds = useRecentlyViewedStore((s) => s.productIds);
  const products = useCatalogStore((s) => s.products);

  if (!mounted) return null;

  const recentProducts = productIds
    .filter((id) => id !== excludeProductId)
    .map((id) => products.find((p) => p.id === id && p.active))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  if (recentProducts.length === 0) return null;

  return (
    <section className="mt-20 border-t border-[#E7E2DA] pt-14">
      <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917]">
        {locale === "es" ? "Vistos Recientemente" : "Recently Viewed"}
      </h2>
      <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {recentProducts.map((item, idx) => (
          <ProductCard key={item.id} product={item} index={idx} />
        ))}
      </div>
    </section>
  );
}
