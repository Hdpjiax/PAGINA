"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ArrowLeft, Sparkles, MessageSquarePlus } from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toast } from "@/components/ui/Toast";
import { useHydrated } from "@/hooks/useHydrated";
import { useTranslation } from "@/i18n/useTranslation";
import { useReviewsStore } from "@/store/useReviewsStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";

export default function GlobalReviewsPage() {
  const { t, localize } = useTranslation();
  const mounted = useHydrated();
  const reviews = useReviewsStore((s) => s.reviews);
  const addReview = useReviewsStore((s) => s.addReview);
  const products = useCatalogStore((s) => s.products);
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;

  const [starFilter, setStarFilter] = useState<number | "ALL">("ALL");
  const [selectedProductId, setSelectedProductId] = useState(
    products[0]?.id ?? "prod-01"
  );
  const [authorName, setAuthorName] = useState(currentUser?.fullName ?? "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const filteredReviews = useMemo(() => {
    if (starFilter === "ALL") return reviews;
    return reviews.filter((r) => r.rating === starFilter);
  }, [reviews, starFilter]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 5.0;
    return reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
  }, [reviews]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAuthor = (currentUser?.fullName || authorName).trim();
    if (finalAuthor.length < 2 || comment.trim().length < 5) {
      toast.error(t.components.reviews.placeholder);
      return;
    }
    addReview({
      productId: selectedProductId,
      author: finalAuthor,
      rating,
      comment,
    });
    setComment("");
    if (!currentUser) setAuthorName("");
    toast.success(t.components.reviews.thanksToast);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-32 pb-20 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="border-b border-[#E7E2DA] pb-8"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#78716C] hover:text-[#1C1917]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.admin.backToStore}
          </Link>
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
                <Sparkles className="h-3.5 w-3.5" />
                {t.pages.reviewsPage.eyebrow}
              </p>
              <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1C1917]">
                {t.pages.reviewsPage.title}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#78716C]">
                {t.pages.reviewsPage.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-[#E7E2DA] bg-white px-5 py-3 shadow-sm">
              <Star className="h-6 w-6 fill-[#C67D53] text-[#C67D53]" />
              <div>
                <p className="font-serif text-2xl font-semibold text-[#1C1917]">
                  {mounted ? avgRating.toFixed(1) : "4.9"} / 5.0
                </p>
                <p className="text-[11px] uppercase tracking-wider text-[#78716C]">
                  {mounted ? reviews.length : 6} {t.store.reviews}
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Top Grid: Rating Breakdown + Add Review Panel */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 space-y-3.5 shadow-sm lg:col-span-5"
          >
            <h2 className="font-serif text-xl font-medium text-[#1C1917]">
              {t.pages.reviewsPage.ratingLabel}
            </h2>
            <div className="space-y-3 pt-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = reviews.filter((r) => r.rating === star).length;
                const pct =
                  reviews.length > 0
                    ? Math.round((count / reviews.length) * 100)
                    : 0;
                return (
                  <div key={star} className="flex items-center gap-3 text-xs">
                    <span className="w-7 font-semibold text-[#1C1917]">
                      {star}★
                    </span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F3EFE9]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full bg-[#C67D53]"
                      />
                    </div>
                    <span className="w-8 text-right text-[#78716C]">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Add Review Panel */}
          <motion.form
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 space-y-4 shadow-sm lg:col-span-7"
          >
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="h-5 w-5 text-[#C67D53]" />
              <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                {t.pages.reviewsPage.writeTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                  {t.pages.reviewsPage.selectPiece}
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
                >
                  {products
                    .filter((p) => p.active)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {localize(p.name)}
                      </option>
                    ))}
                </select>
              </div>

              <Input
                label={t.pages.reviewsPage.yourName}
                required
                value={currentUser?.fullName ?? authorName}
                disabled={Boolean(currentUser)}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Sofía Mendoza"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                {t.pages.reviewsPage.ratingLabel}:
              </span>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <motion.button
                    key={s}
                    type="button"
                    whileHover={{ scale: 1.18 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setRating(s)}
                    className="cursor-pointer"
                  >
                    <Star
                      className={cn(
                        "h-5 w-5 transition-colors",
                        s <= rating
                          ? "fill-[#C67D53] text-[#C67D53]"
                          : "text-[#E7E2DA]"
                      )}
                    />
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                {t.pages.reviewsPage.commentLabel}
              </label>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t.components.reviews.placeholder}
                className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] p-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none focus:ring-2 focus:ring-[#C67D53]/20"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="terracotta" size="md">
                {t.pages.reviewsPage.publishBtn}
              </Button>
            </div>
          </motion.form>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {(["ALL", 5, 4, 3, 2, 1] as const).map((val) => {
            const active = starFilter === val;
            return (
              <button
                key={String(val)}
                type="button"
                onClick={() => setStarFilter(val)}
                className={cn(
                  "relative z-10 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                  active
                    ? "text-[#FAF8F5]"
                    : "border border-[#E7E2DA] bg-white text-[#78716C] hover:text-[#1C1917]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="reviews-filter-pill"
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#1C1917]"
                  />
                )}
                {val === "ALL" ? t.pages.reviewsPage.allRatings : `${val}★`}
              </button>
            );
          })}
        </div>

        {/* Global Reviews Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredReviews.map((rev, idx) => {
              const prod = products.find((p) => p.id === rev.productId);
              const prodImg = prod?.images[0] ?? "";
              return (
                <motion.article
                  key={rev.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(idx * 0.04, 0.2),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex flex-col justify-between rounded-3xl border border-[#E7E2DA] bg-white p-6 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#1C1917]">
                        {rev.author}
                      </span>
                      <span className="text-xs text-[#78716C]">
                        {rev.createdAt}
                      </span>
                    </div>

                    <div className="mt-2 flex gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-[#C67D53] text-[#C67D53]"
                        />
                      ))}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#78716C]">
                      {rev.comment}
                    </p>
                  </div>

                  {prod && (
                    <Link
                      href={`/product/${prod.slug}`}
                      className="mt-5 flex items-center gap-3 rounded-2xl border border-[#E7E2DA]/80 bg-[#FAF8F5] p-2.5 transition-colors hover:border-[#C67D53]"
                    >
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                        {prodImg && (
                          <Image
                            src={prodImg}
                            alt={localize(prod.name)}
                            fill
                            unoptimized={prodImg.startsWith("data:")}
                            sizes="44px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <span className="truncate font-serif text-xs font-medium text-[#1C1917]">
                        {localize(prod.name)}
                      </span>
                    </Link>
                  )}
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
