"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RecentlyViewedState {
  productIds: string[];
  recordView: (productId: string) => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      productIds: [],
      recordView: (productId) =>
        set((state) => {
          const next = [
            productId,
            ...state.productIds.filter((id) => id !== productId),
          ].slice(0, 8);
          return { productIds: next };
        }),
    }),
    {
      name: "atelier-recently-viewed",
    }
  )
);
