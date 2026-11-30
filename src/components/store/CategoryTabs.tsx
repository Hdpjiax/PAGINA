"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { cn } from "@/lib/utils";

export function CategoryTabs() {
  const { localize } = useTranslation();
  const pathname = usePathname();
  const categories = useCatalogStore((s) => s.categories);

  const visibleCategories = [...categories]
    .filter((c) => c.visible)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="w-full overflow-x-auto no-scrollbar px-5 sm:px-8 pb-2 md:flex md:justify-center">
      <div className="inline-flex min-w-max items-center gap-1.5 rounded-full bg-[#F3EFE9]/90 p-1.5 backdrop-blur-sm shadow-[0_2px_12px_-4px_rgba(28,25,23,0.08)]">
        {visibleCategories.map((cat) => {
          const targetHref = `/collections/${cat.slug}`;
          const isActive =
            pathname === targetHref ||
            (cat.slug === "all" && pathname === "/");
          return (
            <Link
              key={cat.id}
              href={targetHref}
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
            </Link>
          );
        })}
      </div>
    </div>
  );
}
