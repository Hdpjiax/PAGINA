import React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "new" | "sale" | "terracotta" | "outline" | "success" | "warning" | "danger";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeStyles: Record<BadgeVariant, string> = {
  default: "bg-[#E7E2DA] text-[#1C1917]",
  new: "bg-[#1C1917] text-[#FAF8F5]",
  sale: "bg-[#C67D53] text-[#FAF8F5]",
  terracotta: "bg-[#C67D53]/15 text-[#A8643E] border border-[#C67D53]/30",
  outline: "bg-transparent text-[#1C1917] border border-[#1C1917]/25",
  success: "bg-emerald-900/10 text-emerald-800 border border-emerald-800/20",
  warning: "bg-amber-900/10 text-amber-800 border border-amber-800/20",
  danger: "bg-rose-900/10 text-rose-800 border border-rose-800/20",
};

export function Badge({
  variant = "default",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]",
        badgeStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
