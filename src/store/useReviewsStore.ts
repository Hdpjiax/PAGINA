"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ReviewsState {
  reviews: ProductReview[];
  addReview: (payload: {
    productId: string;
    author: string;
    rating: number;
    comment: string;
  }) => void;
}

const SEED_REVIEWS: ProductReview[] = [
  {
    id: "rev-seed-1",
    productId: "prod-01",
    author: "Sofía Mendoza",
    rating: 5,
    comment:
      "La textura del lino belga supera las fotografías. Llegó perfectamente embalado y transformó por completo la estancia.",
    createdAt: "2026-10-14",
  },
  {
    id: "rev-seed-2",
    productId: "prod-01",
    author: "Daniel Whitaker",
    rating: 5,
    comment:
      "Impeccable architectural proportions and gallery-grade joinery. Delivery was punctual and assembly effortless.",
    createdAt: "2026-09-28",
  },
  {
    id: "rev-seed-3",
    productId: "prod-01",
    author: "Camila Herrera",
    rating: 4,
    comment:
      "Excelente relación entre diseño editorial y precio. Muy cómodo para el uso diario.",
    createdAt: "2026-09-05",
  },
];

export const useReviewsStore = create<ReviewsState>()(
  persist(
    (set) => ({
      reviews: SEED_REVIEWS,
      addReview: ({ productId, author, rating, comment }) =>
        set((state) => ({
          reviews: [
            {
              id: `rev-${Date.now()}`,
              productId,
              author: author.trim(),
              rating,
              comment: comment.trim(),
              createdAt: new Date().toISOString().slice(0, 10),
            },
            ...state.reviews,
          ],
        })),
    }),
    {
      name: "atelier-reviews",
    }
  )
);
