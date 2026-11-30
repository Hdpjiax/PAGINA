"use client";

import React, { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { toast } from "@/components/ui/Toast";
import { useTranslation } from "@/i18n/useTranslation";
import { useReviewsStore } from "@/store/useReviewsStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useUIStore } from "@/store/useUIStore";
import { cn } from "@/lib/utils";

const SAMPLE_REVIEWS = [
  {
    id: "rev-1",
    author: "Sofía Mendoza",
    rating: 5,
    date: "2026-10-14",
    es: "La textura del material supera las fotografías. Llegó perfectamente embalado y transformó por completo la estancia.",
    en: "The material texture surpasses the photos. Arrived impeccably crated and completely transformed our room.",
  },
  {
    id: "rev-2",
    author: "Daniel Whitaker",
    rating: 5,
    date: "2026-09-28",
    es: "Proporciones arquitectónicas impecables y acabados de galería. La entrega fue puntual y el ensamblaje impecable.",
    en: "Impeccable architectural proportions and gallery-grade joinery. Delivery was punctual and assembly effortless.",
  },
  {
    id: "rev-3",
    author: "Camila Herrera",
    rating: 4,
    date: "2026-09-05",
    es: "Excelente relación entre diseño editorial y precio. Muy cómodo para el uso diario.",
    en: "Outstanding balance of editorial design and accessible pricing. Very comfortable for daily living.",
  },
];

interface ProductReviewsSectionProps {
  productId: string;
}

export function ProductReviewsSection({ productId }: ProductReviewsSectionProps) {
  const { locale, t } = useTranslation();
  const allReviews = useReviewsStore((s) => s.reviews);
  const addReview = useReviewsStore((s) => s.addReview);
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const openAuth = useUIStore((s) => s.openAuth);

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const productReviews = allReviews.filter((r) => r.productId === productId);
  const displayReviews =
    productReviews.length > 0
      ? productReviews
      : SAMPLE_REVIEWS.map((s) => ({
          id: s.id,
          productId,
          author: s.author,
          rating: s.rating,
          comment: s[locale],
          createdAt: s.date,
        }));

  const avg =
    displayReviews.reduce((s, r) => s + r.rating, 0) / displayReviews.length;

  return (
    <section className="mt-20 border-t border-[#E7E2DA] pt-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917]">
          {t.components.reviews.title}
        </h2>
        <div className="flex items-center gap-1.5 text-sm">
          <Star className="h-4 w-4 fill-[#C67D53] text-[#C67D53]" />
          <span className="font-semibold">{avg.toFixed(1)}</span>
          <span className="text-[#78716C]">
            / 5.0 ({displayReviews.length} {t.store.reviews})
          </span>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 space-y-2.5 lg:col-span-4">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = displayReviews.filter((r) => r.rating === star).length;
            const pct = Math.round((count / displayReviews.length) * 100);
            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="w-6 font-semibold text-[#1C1917]">{star}★</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F3EFE9]">
                  <div
                    className="h-full rounded-full bg-[#C67D53]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-right text-[#78716C]">{count}</span>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 lg:col-span-8">
          {currentUser ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (reviewComment.trim().length < 5) return;
                addReview({
                  productId,
                  author: currentUser.fullName,
                  rating: reviewRating,
                  comment: reviewComment,
                });
                setReviewComment("");
                toast.success(t.components.reviews.thanksToast);
              }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                  {t.components.reviews.reviewAs}{" "}
                  <strong className="text-[#1C1917]">
                    {currentUser.fullName}
                  </strong>
                </span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setReviewRating(s)}
                      className="cursor-pointer"
                    >
                      <Star
                        className={cn(
                          "h-4 w-4",
                          s <= reviewRating
                            ? "fill-[#C67D53] text-[#C67D53]"
                            : "text-[#E7E2DA]"
                        )}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={2}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder={t.components.reviews.placeholder}
                className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] p-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
              />
              <Button type="submit" variant="primary" size="sm">
                {t.components.reviews.submit}
              </Button>
            </form>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3">
              <p className="text-sm text-[#78716C]">
                {t.components.reviews.signInPrompt}
              </p>
              <Button variant="outline" size="sm" onClick={openAuth}>
                {t.auth.signInBtn}
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {displayReviews.map((rev) => (
          <div
            key={rev.id}
            className="rounded-2xl border border-[#E7E2DA] bg-white/80 p-6"
          >
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm text-[#1C1917]">
                {rev.author}
              </span>
              <span className="text-xs text-[#78716C]">{rev.createdAt}</span>
            </div>
            <div className="mt-2 flex gap-0.5">
              {Array.from({ length: rev.rating }).map((_, idx) => (
                <Star
                  key={idx}
                  className="h-3.5 w-3.5 fill-[#C67D53] text-[#C67D53]"
                />
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#78716C]">
              {rev.comment}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
