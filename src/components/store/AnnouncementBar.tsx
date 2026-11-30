"use client";

import React, { useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Check, X } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { usePromotionsStore } from "@/store/usePromotionsStore";
import { useCartStore } from "@/store/useCartStore";

export function AnnouncementBar() {
  const { locale, localize } = useTranslation();
  const announcement = usePromotionsStore((s) => s.announcement);
  const applyCoupon = useCartStore((s) => s.applyCoupon);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [dismissed, setDismissed] = useState(false);
  const [applied, setApplied] = useState(false);

  if (!mounted || !announcement.active || dismissed) return null;

  const handleApplyCode = () => {
    if (!announcement.couponCode) return;
    applyCoupon(announcement.couponCode);
    setApplied(true);
    setTimeout(() => setApplied(false), 2000);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        className="relative z-50 bg-[#1C1917] text-[#FAF8F5] border-b border-white/10"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 px-10 py-2 text-center text-[11px] sm:text-xs">
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#C67D53] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]">
            <Sparkles className="h-2.5 w-2.5" />
            {localize(announcement.badgeText)}
          </span>

          <span className="text-[#E7E2DA] truncate">
            {localize(announcement.text)}
          </span>

          {announcement.couponCode && (
            <button
              type="button"
              onClick={handleApplyCode}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#C67D53]/60 bg-[#C67D53]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FAF8F5] hover:bg-[#C67D53] transition-colors cursor-pointer"
            >
              {applied ? (
                <>
                  <Check className="h-3 w-3" />
                  {locale === "es" ? "Aplicado" : "Applied"}
                </>
              ) : (
                announcement.couponCode
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Close announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#E7E2DA]/60 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
