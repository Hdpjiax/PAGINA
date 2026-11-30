"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Eye, Plus } from "lucide-react";
import { ROOM_HOTSPOTS, SHOP_THE_ROOM_IMAGE } from "@/data/shopTheRoom";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useUIStore } from "@/store/useUIStore";
import { useTranslation } from "@/i18n/useTranslation";
import { cn, formatPrice } from "@/lib/utils";

export function ShopTheRoom() {
  const { locale, t, localize } = useTranslation();
  const products = useCatalogStore((s) => s.products);
  const openQuickView = useUIStore((s) => s.openQuickView);

  const [activeHotspotId, setActiveHotspotId] = useState<string>(
    ROOM_HOTSPOTS[0]?.id ?? ""
  );
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1, 1.04]);

  return (
    <section
      id="shop-the-room"
      className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
            ATELIER CURATION
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
            {t.store.shopRoomTitle}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-[#78716C]">
            {t.store.shopRoomSubtitle}
          </p>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-3xl border border-[#E7E2DA] bg-[#E7E2DA] shadow-xl"
      >
        <motion.div style={{ scale: imageScale }} className="absolute inset-0">
          <Image
            src={SHOP_THE_ROOM_IMAGE}
            alt={t.store.shopRoomTitle}
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/35 via-transparent to-transparent pointer-events-none" />

        {ROOM_HOTSPOTS.map((spot) => {
          const product = products.find((p) => p.id === spot.productId);
          if (!product) return null;
          const isActive = activeHotspotId === spot.id;

          return (
            <div
              key={spot.id}
              style={{
                left: `${spot.xPercent}%`,
                top: `${spot.yPercent}%`,
              }}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
            >
              {/* Pulsing Hotspot Button */}
              <button
                type="button"
                onClick={() => setActiveHotspotId(spot.id)}
                onMouseEnter={() => setActiveHotspotId(spot.id)}
                aria-label={localize(product.name)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#FAF8F5] text-[#1C1917] shadow-lg transition-transform hover:scale-110 cursor-pointer"
              >
                <span className="absolute inset-0 animate-ping rounded-full bg-[#C67D53]/60" />
                <Plus
                  className={cn(
                    "relative h-4 w-4 transition-transform duration-200",
                    isActive && "rotate-45 text-[#C67D53]"
                  )}
                />
              </button>

              {/* Floating Product Card */}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "absolute z-20 mt-3 w-56 sm:w-64 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5]/95 p-3 shadow-2xl backdrop-blur-md",
                      spot.xPercent > 60 ? "right-0" : "left-1/2 -translate-x-1/2"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                        <Image
                          src={product.images[0]}
                          alt={localize(product.name)}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-sm font-medium text-[#1C1917]">
                          {localize(product.name)}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-[#C67D53]">
                          {formatPrice(product.price, locale)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openQuickView(product.id)}
                      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1C1917] py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] transition-colors hover:bg-[#C67D53] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {t.store.quickView}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
