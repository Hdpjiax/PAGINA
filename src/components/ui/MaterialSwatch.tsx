"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface MaterialSwatchProps {
  colorHex: string;
  label: string;
  active: boolean;
  onClick: () => void;
  size?: "sm" | "md";
}

export function MaterialSwatch({
  colorHex,
  label,
  active,
  onClick,
  size = "sm",
}: MaterialSwatchProps) {
  const [hovered, setHovered] = React.useState(false);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className={cn(
          "relative overflow-hidden rounded-full border transition-all duration-200 cursor-pointer",
          size === "sm" ? "h-4.5 w-4.5" : "h-6 w-6",
          active
            ? "scale-110 ring-2 ring-[#1C1917] ring-offset-2 ring-offset-[#FAF8F5] border-black/20"
            : "border-black/20 hover:scale-110"
        )}
        style={{
          backgroundColor: colorHex,
          backgroundImage:
            "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.32) 0%, transparent 55%), repeating-linear-gradient(45deg, rgba(0,0,0,0.04) 0px, rgba(0,0,0,0.04) 1px, transparent 1px, transparent 3px)",
        }}
      />

      <AnimatePresence>
        {hovered && (
          <motion.span
            initial={{ opacity: 0, y: 4, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.94 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute -top-8 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#1C1917] px-2.5 py-0.5 text-[10px] font-medium text-[#FAF8F5] shadow-md"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
