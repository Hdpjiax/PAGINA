"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Category, Product } from "@/types";
import { INITIAL_PRODUCTS } from "@/data/products";
import { INITIAL_CATEGORIES } from "@/data/categories";
import { repository } from "@/lib/repository";

interface CatalogState {
  products: Product[];
  categories: Category[];
  addProduct: (product: Product) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductActive: (id: string) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  reorderCategories: (categories: Category[]) => void;
  resetCatalog: () => void;
}

export const useCatalogStore = create<CatalogState>()(
  persist(
    (set) => ({
      products: INITIAL_PRODUCTS,
      categories: INITIAL_CATEGORIES,
      addProduct: (product) => {
        void repository.upsertProduct(product);
        set((state) => ({ products: [product, ...state.products] }));
      },
      updateProduct: (id, updates) =>
        set((state) => {
          const updated = state.products.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          );
          const target = updated.find((p) => p.id === id);
          if (target) void repository.upsertProduct(target);
          return { products: updated };
        }),
      deleteProduct: (id) => {
        void repository.deleteProduct(id);
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        }));
      },
      toggleProductActive: (id) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, active: !p.active } : p
          ),
        })),
      addCategory: (category) =>
        set((state) => ({ categories: [...state.categories, category] })),
      updateCategory: (id, updates) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),
      reorderCategories: (categories) => set({ categories }),
      resetCatalog: () =>
        set({ products: INITIAL_PRODUCTS, categories: INITIAL_CATEGORIES }),
    }),
    {
      name: "atelier-catalog",
    }
  )
);
