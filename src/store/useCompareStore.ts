"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CompareState {
  productIds: string[];
  isCompareOpen: boolean;
  toggleCompare: (productId: string) => "added" | "removed" | "max";
  clearCompare: () => void;
  openCompare: () => void;
  closeCompare: () => void;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      productIds: [],
      isCompareOpen: false,
      toggleCompare: (productId) => {
        const current = get().productIds;
        if (current.includes(productId)) {
          set({ productIds: current.filter((id) => id !== productId) });
          return "removed";
        }
        if (current.length >= 3) {
          return "max";
        }
        set({ productIds: [...current, productId] });
        return "added";
      },
      clearCompare: () => set({ productIds: [], isCompareOpen: false }),
      openCompare: () => set({ isCompareOpen: true }),
      closeCompare: () => set({ isCompareOpen: false }),
    }),
    {
      name: "atelier-compare",
      partialize: (state) => ({ productIds: state.productIds }),
    }
  )
);
