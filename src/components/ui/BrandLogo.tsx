import React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  showWordmark?: boolean;
  tone?: "dark" | "light";
}

export function BrandLogo({
  className,
  showWordmark = true,
  tone = "dark",
}: BrandLogoProps) {
  const strokeMain = tone === "light" ? "#FAF8F5" : "#1C1917";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className="h-7 w-7 shrink-0"
        aria-hidden="true"
      >
        <path
          d="M8 33V18C8 11.373 13.373 6 20 6C26.627 6 32 11.373 32 18V33"
          stroke={strokeMain}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M14.5 33V20C14.5 16.962 16.962 14.5 20 14.5C23.038 14.5 25.5 16.962 25.5 20V33"
          stroke="#C67D53"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <line
          x1="5"
          y1="33"
          x2="35"
          y2="33"
          stroke={strokeMain}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      {showWordmark && (
        <span className="font-serif text-lg sm:text-xl font-semibold tracking-[0.16em] uppercase">
          ATELIER HOME
        </span>
      )}
    </span>
  );
}
