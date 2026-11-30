"use client";

import React, { useState } from "react";
import { Plus, Star, Trash2 } from "lucide-react";
import { toast } from "@/components/ui/Toast";
import { useTranslation } from "@/i18n/useTranslation";
import { useReviewsStore } from "@/store/useReviewsStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export function AdminReviews() {
  const { locale, t, localize } = useTranslation();
  const reviews = useReviewsStore((s) => s.reviews);
  const addReview = useReviewsStore((s) => s.addReview);
  const deleteReview = useReviewsStore((s) => s.deleteReview);
  const products = useCatalogStore((s) => s.products);

  const [productId, setProductId] = useState(products[0]?.id ?? "prod-01");
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;
    addReview({
      productId,
      author,
      rating: Number(rating) || 5,
      comment,
    });
    setAuthor("");
    setComment("");
    toast.success(
      locale === "es" ? "Reseña agregada" : "Review added"
    );
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="rounded-3xl border border-[#E7E2DA] bg-white p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <h2 className="font-serif text-lg font-medium text-[#1C1917]">
          {t.pages.reviewsPage.writeTitle}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Select
            label={t.pages.reviewsPage.selectPiece}
            value={productId}
            onChange={setProductId}
            options={products.map((p) => ({ value: p.id, label: localize(p.name) }))}
          />
          <Input
            label={t.pages.reviewsPage.yourName}
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Sofía Mendoza"
          />
          <Select
            label={t.pages.reviewsPage.ratingLabel}
            value={rating}
            onChange={setRating}
            searchable={false}
            options={[5, 4, 3, 2, 1].map((s) => ({
              value: String(s),
              label: `${s} ★`,
            }))}
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1 w-full">
            <Input
              label={t.pages.reviewsPage.commentLabel}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t.components.reviews.placeholder}
            />
          </div>
          <Button type="submit" variant="terracotta" size="md" className="shrink-0">
            <Plus className="h-4 w-4" />
            {t.admin.save}
          </Button>
        </div>
      </form>

      <div className="rounded-3xl border border-[#E7E2DA] bg-white divide-y divide-[#E7E2DA]/70 shadow-sm">
        {reviews.map((rev) => {
          const prod = products.find((p) => p.id === rev.productId);
          return (
            <div
              key={rev.id}
              className="flex items-start justify-between gap-4 px-5 py-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-sm text-[#1C1917]">
                    {rev.author}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#C67D53]">
                    {rev.rating}
                    <Star className="h-3 w-3 fill-[#C67D53] text-[#C67D53]" />
                  </span>
                  <span className="text-xs text-[#78716C]">
                    · {prod ? localize(prod.name) : rev.productId}
                  </span>
                </div>
                <p className="text-xs text-[#78716C] leading-relaxed">
                  {rev.comment}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  deleteReview(rev.id);
                  toast.info(
                    locale === "es" ? "Reseña eliminada" : "Review deleted"
                  );
                }}
                aria-label={t.admin.delete}
                className="rounded-full p-2 text-[#78716C] hover:text-rose-600 cursor-pointer shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
