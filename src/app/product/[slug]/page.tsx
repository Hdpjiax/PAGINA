"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Heart,
  Layers,
  Minus,
  Plus,
  Star,
  Truck,
  ZoomIn,
} from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { ProductCard } from "@/components/store/ProductCard";
import { DimensionsDiagram } from "@/components/store/DimensionsDiagram";
import { RecentlyViewedSection } from "@/components/store/RecentlyViewedSection";
import { useRecentlyViewedStore } from "@/store/useRecentlyViewedStore";
import { useReviewsStore } from "@/store/useReviewsStore";
import { useAuthStore } from "@/store/useAuthStore";
import { toast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useUIStore } from "@/store/useUIStore";
import { cn, formatPrice } from "@/lib/utils";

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

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C67D53] border-t-transparent" />
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}

function ProductDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const { locale, t, localize } = useTranslation();
  const products = useCatalogStore((s) => s.products);
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const wishlistIds = useWishlistStore((s) => s.productIds);
  const recordView = useRecentlyViewedStore((s) => s.recordView);
  const allReviews = useReviewsStore((s) => s.reviews);
  const addReview = useReviewsStore((s) => s.addReview);
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const openAuth = useUIStore((s) => s.openAuth);

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const product = useMemo(
    () => products.find((p) => p.slug === slug) ?? products[0],
    [products, slug]
  );

  useEffect(() => {
    if (product) recordView(product.id);
  }, [product, recordView]);

  const [selectedVariantId, setSelectedVariantId] = useState(
    product?.variants[0]?.id ?? ""
  );
  const [activeImage, setActiveImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Shipping Estimator
  const [postalCode, setPostalCode] = useState("");
  const [shippingEstimate, setShippingEstimate] = useState<string | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const ctaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const displayedImage =
    activeImage || selectedVariant?.image || product.images[0] || "";

  const gallery = Array.from(
    new Set([
      ...(selectedVariant?.image ? [selectedVariant.image] : []),
      ...product.images,
    ])
  );

  const stock = selectedVariant?.stock ?? 10;
  const isWishlisted = wishlistIds.includes(product.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: localize(product.name),
    description: localize(product.description),
    image: product.images,
    sku: product.id,
    brand: {
      "@type": "Brand",
      name: "ATELIER HOME",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: product.price,
      availability:
        stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    },
  };

  const relatedProducts = products
    .filter(
      (p) =>
        p.active &&
        p.id !== product.id &&
        (p.category === product.category || p.isFeatured)
    )
    .slice(0, 4);

  const handleAddToCart = () => {
    if (!selectedVariant) return;
    addItem(product.id, selectedVariant.id, quantity);
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      openCart();
    }, 600);
  };

  const handleCalculateShipping = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postalCode.trim()) return;
    const isFree = product.price * quantity >= 1200;
    const costText = isFree
      ? locale === "es"
        ? "Envío Gratuito"
        : "Complimentary Shipping"
      : "$85 USD";
    setShippingEstimate(
      locale === "es"
        ? `CP ${postalCode}: Entrega estimada en 4–7 días hábiles (${costText}).`
        : `ZIP ${postalCode}: Estimated delivery in 4–7 business days (${costText}).`
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-32 pb-20 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#78716C]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 hover:text-[#1C1917] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.categories.all}
          </Link>
          <span>/</span>
          <span>{t.categories[product.category]}</span>
          <span>/</span>
          <span className="text-[#1C1917] font-semibold truncate">
            {localize(product.name)}
          </span>
        </div>

        {/* Main 2-Column Product Layout */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Gallery */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div
              onClick={() => setZoomed((z) => !z)}
              className="relative aspect-[4/4.2] w-full overflow-hidden rounded-3xl border border-[#E7E2DA] bg-[#F3EFE9] cursor-zoom-in"
            >
              <Image
                src={displayedImage}
                alt={localize(product.name)}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className={cn(
                  "object-cover transition-transform duration-500 ease-out",
                  zoomed ? "scale-150 cursor-zoom-out" : "scale-100"
                )}
              />
              <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-[#1C1917]/75 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#FAF8F5] backdrop-blur-sm">
                <ZoomIn className="h-3.5 w-3.5" />
                {zoomed ? "1.5x" : "Zoom"}
              </span>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-1">
              {gallery.map((imgUrl) => {
                const active = imgUrl === displayedImage;
                return (
                  <button
                    key={imgUrl}
                    type="button"
                    onClick={() => {
                      setActiveImage(imgUrl);
                      setZoomed(false);
                    }}
                    className={cn(
                      "relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 transition-all cursor-pointer",
                      active
                        ? "border-[#C67D53] scale-[1.03]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={imgUrl}
                      alt=""
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Info & Configuration */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="terracotta">
                {t.categories[product.category]}
              </Badge>
              {product.isNew && <Badge variant="new">{t.store.newBadge}</Badge>}
              <Badge variant={stock <= 4 ? "warning" : "success"}>
                {stock === 0
                  ? t.store.outOfStock
                  : `${t.store.inStock} (${stock})`}
              </Badge>
            </div>

            <h1 className="mt-4 font-serif text-3xl sm:text-4xl font-medium leading-tight text-[#1C1917]">
              {localize(product.name)}
            </h1>

            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-semibold text-[#1C1917]">
                  {formatPrice(product.price, locale)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-base text-[#78716C] line-through">
                    {formatPrice(product.compareAtPrice, locale)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-sm text-[#78716C]">
                <Star className="h-4 w-4 fill-[#C67D53] text-[#C67D53]" />
                <span className="font-semibold text-[#1C1917]">
                  {product.rating.toFixed(1)}
                </span>
                <span>
                  ({product.reviewCount} {t.store.reviews})
                </span>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#78716C]">
              {localize(product.description)}
            </p>

            {/* Variant Selector */}
            {product.variants.length > 0 && (
              <div className="mt-7">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                  {t.store.selectFinish}:{" "}
                  <span className="text-[#1C1917]">
                    {selectedVariant ? localize(selectedVariant.name) : ""}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const active = variant.id === selectedVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setActiveImage(variant.image);
                        }}
                        className={cn(
                          "flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer",
                          active
                            ? "border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]"
                            : "border-[#E7E2DA] bg-white text-[#1C1917] hover:border-[#1C1917]/40"
                        )}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                        {localize(variant.name)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add to Bag Row */}
            <div ref={ctaRef} className="mt-8 flex items-center gap-3">
              <div className="flex h-12 items-center rounded-full border border-[#E7E2DA] bg-white px-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-9 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                  className="p-2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <Button
                variant={addedFeedback ? "terracotta" : "primary"}
                size="lg"
                disabled={stock === 0}
                onClick={handleAddToCart}
                className="flex-1"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    {t.store.addedToCart}
                  </>
                ) : (
                  t.store.addToCart
                )}
              </Button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={t.nav.wishlist}
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer",
                  isWishlisted
                    ? "border-[#C67D53] bg-[#C67D53] text-[#FAF8F5]"
                    : "border-[#E7E2DA] bg-white text-[#1C1917] hover:border-[#1C1917]"
                )}
              >
                <Heart
                  className={cn("h-4 w-4", isWishlisted && "fill-current")}
                />
              </button>
            </div>

            {/* Technical Specs + Visual Dimensions Diagram */}
            <div className="mt-8 space-y-3">
              <DimensionsDiagram dimensions={product.dimensions} />
              <div className="flex items-center gap-3 rounded-2xl border border-[#E7E2DA] bg-white/75 p-4 text-xs">
                <Layers className="h-4 w-4 text-[#C67D53] shrink-0" />
                <span className="font-semibold uppercase tracking-wider text-[#78716C]">
                  {t.store.materials}:
                </span>
                <span className="font-medium text-[#1C1917]">
                  {localize(product.materials)}
                </span>
              </div>
            </div>

            {/* Shipping Estimator */}
            <div className="mt-6 rounded-2xl border border-[#E7E2DA] bg-[#F3EFE9]/70 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
                <Truck className="h-4 w-4 text-[#C67D53]" />
                {t.store.shippingCalc}
              </div>
              <p className="mt-1 text-xs text-[#78716C]">
                {t.store.freeShippingNote}
              </p>

              <form
                onSubmit={handleCalculateShipping}
                className="mt-3 flex gap-2"
              >
                <Input
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder={t.store.postalCode}
                  className="h-10"
                />
                <Button type="submit" variant="secondary" size="sm" className="h-10 shrink-0">
                  {t.store.calculate}
                </Button>
              </form>

              {shippingEstimate && (
                <p className="mt-2.5 text-xs font-medium text-[#C67D53]">
                  {shippingEstimate}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Customer Reviews with Rating Breakdown & Live Form */}
        <section className="mt-20 border-t border-[#E7E2DA] pt-14">
          {(() => {
            const productReviews = allReviews.filter(
              (r) => r.productId === product.id
            );
            const displayReviews =
              productReviews.length > 0
                ? productReviews
                : SAMPLE_REVIEWS.map((s) => ({
                    id: s.id,
                    productId: product.id,
                    author: s.author,
                    rating: s.rating,
                    comment: s[locale],
                    createdAt: s.date,
                  }));
            const avg =
              displayReviews.reduce((s, r) => s + r.rating, 0) /
              displayReviews.length;

            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917]">
                    {locale === "es" ? "Reseñas de Clientes" : "Client Reviews"}
                  </h2>
                  <div className="flex items-center gap-1.5 text-sm">
                    <Star className="h-4 w-4 fill-[#C67D53] text-[#C67D53]" />
                    <span className="font-semibold">{avg.toFixed(1)}</span>
                    <span className="text-[#78716C]">
                      / 5.0 ({displayReviews.length} {t.store.reviews})
                    </span>
                  </div>
                </div>

                {/* Rating Breakdown + Write Review */}
                <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 space-y-2.5 lg:col-span-4">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = displayReviews.filter(
                        (r) => r.rating === star
                      ).length;
                      const pct = Math.round(
                        (count / displayReviews.length) * 100
                      );
                      return (
                        <div key={star} className="flex items-center gap-3 text-xs">
                          <span className="w-6 font-semibold text-[#1C1917]">
                            {star}★
                          </span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#F3EFE9]">
                            <div
                              className="h-full rounded-full bg-[#C67D53]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-8 text-right text-[#78716C]">
                            {count}
                          </span>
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
                            productId: product.id,
                            author: currentUser.fullName,
                            rating: reviewRating,
                            comment: reviewComment,
                          });
                          setReviewComment("");
                          toast.success(
                            locale === "es"
                              ? "¡Gracias por tu reseña!"
                              : "Thank you for your review!"
                          );
                        }}
                        className="space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                            {locale === "es"
                              ? "Publicar reseña como"
                              : "Review as"}{" "}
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
                          placeholder={
                            locale === "es"
                              ? "Comparte tu experiencia con los materiales y acabado..."
                              : "Share your experience with materials and finish..."
                          }
                          className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] p-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
                        />
                        <Button type="submit" variant="primary" size="sm">
                          {locale === "es" ? "Publicar Reseña" : "Submit Review"}
                        </Button>
                      </form>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3">
                        <p className="text-sm text-[#78716C]">
                          {locale === "es"
                            ? "Inicia sesión para compartir tu reseña sobre esta pieza."
                            : "Sign in to share your review for this piece."}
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
                        <span className="text-xs text-[#78716C]">
                          {rev.createdAt}
                        </span>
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
              </>
            );
          })()}
        </section>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 border-t border-[#E7E2DA] pt-14">
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1C1917]">
              {t.store.relatedTitle}
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item, idx) => (
                <ProductCard key={item.id} product={item} index={idx} />
              ))}
            </div>
          </section>
        )}

        <RecentlyViewedSection excludeProductId={product.id} />
      </main>

      <Footer />

      {/* Mobile Sticky Quick-Buy Bar */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 inset-x-0 z-40 flex items-center justify-between gap-3 border-t border-[#E7E2DA] bg-[#FAF8F5]/95 px-4 py-3 backdrop-blur-md shadow-2xl md:hidden"
          >
            <div className="min-w-0">
              <p className="truncate font-serif text-sm font-medium text-[#1C1917]">
                {localize(product.name)}
              </p>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold text-[#C67D53]">
                  {formatPrice(product.price, locale)}
                </span>
                {selectedVariant && (
                  <span className="inline-flex items-center gap-1 text-[#78716C]">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-black/15"
                      style={{ backgroundColor: selectedVariant.colorHex }}
                    />
                    {localize(selectedVariant.name)}
                  </span>
                )}
              </div>
            </div>
            <Button
              variant="terracotta"
              size="sm"
              disabled={stock === 0}
              onClick={handleAddToCart}
              className="shrink-0"
            >
              {t.store.addToCart}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
