"use client";

import React from "react";
import type { ProductDimensions } from "@/types";
import { useTranslation } from "@/i18n/useTranslation";

interface DimensionsDiagramProps {
  dimensions: ProductDimensions;
}

export function DimensionsDiagram({ dimensions }: DimensionsDiagramProps) {
  const { locale } = useTranslation();
  const { heightCm, widthCm, depthCm } = dimensions;

  return (
    <div className="rounded-2xl border border-[#E7E2DA] bg-white/80 p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
          {locale === "es" ? "Diagrama Técnico (cm)" : "Technical Dimensions (cm)"}
        </span>
        <span className="font-mono text-[11px] font-semibold text-[#1C1917]">
          {heightCm} × {widthCm} × {depthCm} cm
        </span>
      </div>

      <div className="flex items-center justify-center py-2">
        <svg
          viewBox="0 0 260 120"
          className="h-24 w-full max-w-[260px]"
          aria-label={`${heightCm} by ${widthCm} by ${depthCm} cm`}
        >
          {/* Isometric architectural volume */}
          <polygon
            points="65,30 175,30 205,48 95,48"
            fill="#F3EFE9"
            stroke="#1C1917"
            strokeWidth="1.2"
          />
          <polygon
            points="65,30 95,48 95,92 65,74"
            fill="#E7E2DA"
            stroke="#1C1917"
            strokeWidth="1.2"
          />
          <rect
            x="95"
            y="48"
            width="110"
            height="44"
            fill="#FAF8F5"
            stroke="#1C1917"
            strokeWidth="1.2"
          />

          {/* Height dimension line (left) */}
          <line x1="45" y1="30" x2="45" y2="74" stroke="#C67D53" strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="45" cy="30" r="2" fill="#C67D53" />
          <circle cx="45" cy="74" r="2" fill="#C67D53" />
          <text
            x="38"
            y="55"
            textAnchor="end"
            className="fill-[#1C1917] text-[10px] font-mono font-semibold"
          >
            {heightCm}
          </text>

          {/* Width dimension line (bottom) */}
          <line x1="95" y1="104" x2="205" y2="104" stroke="#C67D53" strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="95" cy="104" r="2" fill="#C67D53" />
          <circle cx="205" cy="104" r="2" fill="#C67D53" />
          <text
            x="150"
            y="116"
            textAnchor="middle"
            className="fill-[#1C1917] text-[10px] font-mono font-semibold"
          >
            {locale === "es" ? `Ancho ${widthCm}` : `W ${widthCm}`}
          </text>

          {/* Depth dimension line (top right) */}
          <line x1="183" y1="24" x2="213" y2="42" stroke="#C67D53" strokeWidth="1.2" strokeDasharray="3 2" />
          <text
            x="218"
            y="34"
            textAnchor="start"
            className="fill-[#78716C] text-[10px] font-mono font-semibold"
          >
            {locale === "es" ? `Prof. ${depthCm}` : `D ${depthCm}`}
          </text>
        </svg>
      </div>
    </div>
  );
}
