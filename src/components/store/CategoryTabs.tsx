"use client";

import React from "react";
import { motion } from "framer-motion";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useUIStore } from "@/store/useUIStore";
import { cn } from "@/lib/utils";

export function CategoryTabs() {
  const { localize } = useTranslation();
  const categories = useCatalogStore((s) => s.categories);
  const activeCategory = useUIStore((s) => s.activeCategory);
  const setActiveCategory = useUIStore((s) => s.setActiveCategory);

  const visibleCategories = [...categories]
    .filter((c) => c.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="w-full overflow-x-auto pb-2 scrollbar-none">
      <div className="inline-flex min-w-max items-center gap-1.5 rounded-full border border-[#E7E2DA] bg-[#F3EFE9]/80 p-1.5 backdrop-blur-sm">
        {visibleCategories.map((cat) => {
          const isActive = activeCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.slug)}
              className={cn(
                "relative z-10 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap",
                isActive
                  ? "text-[#FAF8F5]"
                  : "text-[#78716C] hover:text-[#1C1917]"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="active-category-tab"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full bg-[#1C1917] shadow-sm"
                />
              )}
              {localize(cat.name)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
