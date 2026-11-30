"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CategorySlug, LocalizedText } from "@/types";
import { repository } from "@/lib/repository";

export interface AnnouncementConfig {
  active: boolean;
  text: LocalizedText;
  couponCode: string;
  badgeText: LocalizedText;
}

export interface PromoBanner {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  badge: LocalizedText;
  image: string;
  couponCode: string;
  discountPercent: number;
  ctaLabel: LocalizedText;
  targetCategory: CategorySlug;
  active: boolean;
}

export interface PromoCoupon {
  id: string;
  code: string;
  discountPercent: number;
  active: boolean;
  description: LocalizedText;
}

interface PromotionsState {
  announcement: AnnouncementConfig;
  banners: PromoBanner[];
  coupons: PromoCoupon[];
  updateAnnouncement: (updates: Partial<AnnouncementConfig>) => void;
  addBanner: (banner: PromoBanner) => void;
  updateBanner: (id: string, updates: Partial<PromoBanner>) => void;
  deleteBanner: (id: string) => void;
  addCoupon: (coupon: PromoCoupon) => void;
  toggleCoupon: (id: string) => void;
  deleteCoupon: (id: string) => void;
}

const INITIAL_ANNOUNCEMENT: AnnouncementConfig = {
  active: true,
  badgeText: { es: "EDICIÓN LIMITADA", en: "LIMITED EVENT" },
  text: {
    es: "10% de descuento en tu primera orden + Envío White-Glove gratis sobre $1,200 USD",
    en: "10% off your first order + Complimentary White-Glove delivery over $1,200 USD",
  },
  couponCode: "HOGAR10",
};

const INITIAL_BANNERS: PromoBanner[] = [
  {
    id: "promo-autumn",
    title: {
      es: "Santuario de Otoño: Hasta 20% en Salas y Comedores",
      en: "Autumn Sanctuary: Up to 20% Off Living & Dining",
    },
    subtitle: {
      es: "Combina lino belga, roble europeo y piedra natural. Aplica el código ATELIER15 en tu bolsa para un 15% adicional.",
      en: "Layer Belgian linen, European oak, and natural stone. Use code ATELIER15 in your bag for an extra 15% off.",
    },
    badge: { es: "PROMOCIÓN ACTIVA · -15%", en: "ACTIVE CAMPAIGN · -15%" },
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85",
    couponCode: "ATELIER15",
    discountPercent: 15,
    ctaLabel: { es: "Explorar Sala", en: "Shop Living Room" },
    targetCategory: "living",
    active: true,
  },
];

const INITIAL_COUPONS: PromoCoupon[] = [
  {
    id: "cpn-1",
    code: "HOGAR10",
    discountPercent: 10,
    active: true,
    description: {
      es: "10% de bienvenida en toda la tienda",
      en: "10% welcome discount storewide",
    },
  },
  {
    id: "cpn-2",
    code: "ATELIER15",
    discountPercent: 15,
    active: true,
    description: {
      es: "15% en colección Otoño/Invierno",
      en: "15% off Autumn/Winter collection",
    },
  },
];

export const usePromotionsStore = create<PromotionsState>()(
  persist(
    (set) => ({
      announcement: INITIAL_ANNOUNCEMENT,
      banners: INITIAL_BANNERS,
      coupons: INITIAL_COUPONS,
      updateAnnouncement: (updates) =>
        set((state) => ({
          announcement: { ...state.announcement, ...updates },
        })),
      addBanner: (banner) =>
        set((state) => ({ banners: [banner, ...state.banners] })),
      updateBanner: (id, updates) =>
        set((state) => ({
          banners: state.banners.map((b) =>
            b.id === id ? { ...b, ...updates } : b
          ),
        })),
      deleteBanner: (id) =>
        set((state) => ({
          banners: state.banners.filter((b) => b.id !== id),
        })),
      addCoupon: (coupon) => {
        void repository.upsertCoupon(coupon);
        set((state) => ({ coupons: [coupon, ...state.coupons] }));
      },
      toggleCoupon: (id) =>
        set((state) => {
          const next = state.coupons.map((c) =>
            c.id === id ? { ...c, active: !c.active } : c
          );
          const target = next.find((c) => c.id === id);
          if (target) void repository.upsertCoupon(target);
          return { coupons: next };
        }),
      deleteCoupon: (id) => {
        void repository.deleteCoupon(id);
        set((state) => ({
          coupons: state.coupons.filter((c) => c.id !== id),
        }));
      },
    }),
    {
      name: "atelier-promotions",
    }
  )
);
