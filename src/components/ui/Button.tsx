"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "terracotta";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#1C1917] text-[#FAF8F5] hover:bg-[#2F2A27] shadow-sm border border-[#1C1917]",
  secondary:
    "bg-[#E7E2DA] text-[#1C1917] hover:bg-[#DDD5C9] border border-[#E7E2DA]",
  outline:
    "bg-transparent text-[#1C1917] border border-[#1C1917]/25 hover:border-[#1C1917] hover:bg-[#1C1917]/5",
  ghost:
    "bg-transparent text-[#1C1917] hover:bg-[#E7E2DA]/60 border border-transparent",
  terracotta:
    "bg-[#C67D53] text-[#FAF8F5] hover:bg-[#B26B43] shadow-sm border border-[#C67D53]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs tracking-wider uppercase",
  md: "h-11 px-6 text-xs tracking-[0.14em] uppercase",
  lg: "h-13 px-8 text-sm tracking-[0.14em] uppercase",
};

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ y: -1.5 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 450, damping: 28 }}
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:pointer-events-none select-none",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : null}
      {children}
    </motion.button>
  );
}
