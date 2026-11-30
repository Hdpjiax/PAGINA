"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  side?: "left" | "right";
  title?: string;
  children: React.ReactNode;
  className?: string;
  closeLabel?: string;
}

export function Drawer({
  open,
  onClose,
  side = "right",
  title,
  children,
  className,
  closeLabel = "Close",
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const initialX = side === "right" ? "100%" : "-100%";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className={cn(
            "fixed inset-0 z-50 flex bg-[#1C1917]/55 backdrop-blur-sm",
            side === "right" ? "justify-end" : "justify-start"
          )}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: initialX }}
            animate={{ x: 0 }}
            exit={{ x: initialX }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "flex h-full w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl border-[#E7E2DA]",
              side === "right" ? "border-l" : "border-r",
              className
            )}
          >
            {title && (
              <div className="flex items-center justify-between border-b border-[#E7E2DA] px-6 py-5">
                <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                  {title}
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={closeLabel}
                  className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA]/70 hover:text-[#1C1917] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
