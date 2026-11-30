"use client";

import React from "react";
import { motion } from "framer-motion";
import { useTranslation } from "@/i18n/useTranslation";

const ITEMS_ES = [
  "Roble Europeo FSC",
  "Lino Belga Lavado",
  "Travertino Romano",
  "Lana Virgen de Nueva Zelanda",
  "Latón Cepillado a Mano",
  "Entrega White-Glove",
];

const ITEMS_EN = [
  "FSC European Oak",
  "Stone-Washed Belgian Linen",
  "Natural Roman Travertine",
  "New Zealand Virgin Wool",
  "Hand-Brushed Brass",
  "White-Glove Delivery",
];

export function MaterialMarquee() {
  const { locale } = useTranslation();
  const list = locale === "es" ? ITEMS_ES : ITEMS_EN;
  const repeated = [...list, ...list, ...list];

  return (
    <div className="overflow-hidden border-y border-[#E7E2DA] bg-[#F3EFE9] py-4 select-none">
      <motion.div
        animate={{ x: ["0%", "-33.333%"] }}
        transition={{ repeat: Infinity, duration: 28, ease: "linear" }}
        className="flex w-max items-center gap-10 whitespace-nowrap"
      >
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-10">
            <span className="font-serif text-lg sm:text-xl italic text-[#1C1917]/85">
              {label}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[#C67D53]" />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
