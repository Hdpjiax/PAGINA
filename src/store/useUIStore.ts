"use client";

import { create } from "zustand";
import type { CategorySlug } from "@/types";

interface UIState {
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isAuthOpen: boolean;
  quickViewProductId: string | null;
  activeCategory: CategorySlug;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openAuth: () => void;
  closeAuth: () => void;
  openQuickView: (productId: string) => void;
  closeQuickView: () => void;
  setActiveCategory: (category: CategorySlug) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isCartOpen: false,
  isSearchOpen: false,
  isAuthOpen: false,
  quickViewProductId: null,
  activeCategory: "all",
  openCart: () => set({ isCartOpen: true }),
  closeCart: () => set({ isCartOpen: false }),
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),
  openAuth: () => set({ isAuthOpen: true }),
  closeAuth: () => set({ isAuthOpen: false }),
  openQuickView: (productId) => set({ quickViewProductId: productId }),
  closeQuickView: () => set({ quickViewProductId: null }),
  setActiveCategory: (activeCategory) => set({ activeCategory }),
}));
