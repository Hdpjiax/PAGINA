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
  deleteReview: (id: string) => void;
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
    productId: "prod-05",
    author: "Valeria Domínguez",
    rating: 5,
    comment:
      "El roble europeo de la mesa Oslo tiene un acabado mate espectacular. Caben 8 personas con total comodidad.",
    createdAt: "2026-10-02",
  },
  {
    id: "rev-seed-4",
    productId: "prod-18",
    author: "Alejandro Ruiz",
    rating: 5,
    comment:
      "La base de travertino es muy sólida y el arco de latón ilumina el rincón de lectura con una calidez única.",
    createdAt: "2026-09-19",
  },
  {
    id: "rev-seed-5",
    productId: "prod-09",
    author: "Camila Herrera",
    rating: 4,
    comment:
      "Diseño minimalista japonés impecable. Las mesas flotantes integradas hacen que la recámara luzca súper limpia.",
    createdAt: "2026-09-05",
  },
  {
    id: "rev-seed-6",
    productId: "prod-22",
    author: "Elena Navarro",
    rating: 5,
    comment:
      "El espejo Palazzo multiplicó la luz natural de mi sala. El marco delgado en latón se ve de galería.",
    createdAt: "2026-10-21",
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
      deleteReview: (id) =>
        set((state) => ({
          reviews: state.reviews.filter((r) => r.id !== id),
        })),
    }),
    {
      name: "atelier-reviews",
    }
  )
);
