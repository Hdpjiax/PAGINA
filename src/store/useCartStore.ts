"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types";
import { usePromotionsStore } from "@/store/usePromotionsStore";

interface CartState {
  items: CartItem[];
  couponCode: string | null;
  addItem: (productId: string, variantId: string, quantity?: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  clearCart: () => void;
  totalItems: () => number;
}

export function getCouponDiscountRate(code: string | null): number {
  if (!code) return 0;
  const normalized = code.trim().toUpperCase();
  const coupons = usePromotionsStore.getState().coupons;
  const match = coupons.find((c) => c.active && c.code.toUpperCase() === normalized);
  return match ? match.discountPercent / 100 : 0;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      addItem: (productId, variantId, quantity = 1) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.productId === productId && i.variantId === variantId
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === productId && i.variantId === variantId
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
            };
          }
          return {
            items: [...state.items, { productId, variantId, quantity }],
          };
        }),
      removeItem: (productId, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variantId === variantId)
          ),
        })),
      updateQuantity: (productId, variantId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (i) => !(i.productId === productId && i.variantId === variantId)
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId && i.variantId === variantId
                ? { ...i, quantity }
                : i
            ),
          };
        }),
      applyCoupon: (code) => {
        const normalized = code.trim().toUpperCase();
        const rate = getCouponDiscountRate(normalized);
        if (rate > 0) {
          set({ couponCode: normalized });
          return true;
        }
        return false;
      },
      removeCoupon: () => set({ couponCode: null }),
      clearCart: () => set({ items: [], couponCode: null }),
      totalItems: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    {
      name: "atelier-cart",
    }
  )
);
