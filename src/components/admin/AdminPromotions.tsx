"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Megaphone,
  Tag,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  Sparkles,
} from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { usePromotionsStore } from "@/store/usePromotionsStore";
import { compressImageFile } from "@/lib/imageOptimizer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import type { CategorySlug } from "@/types";

export function AdminPromotions() {
  const { locale, t, localize } = useTranslation();
  const announcement = usePromotionsStore((s) => s.announcement);
  const banners = usePromotionsStore((s) => s.banners);
  const coupons = usePromotionsStore((s) => s.coupons);
  const updateAnnouncement = usePromotionsStore((s) => s.updateAnnouncement);
  const addBanner = usePromotionsStore((s) => s.addBanner);
  const updateBanner = usePromotionsStore((s) => s.updateBanner);
  const deleteBanner = usePromotionsStore((s) => s.deleteBanner);
  const addCoupon = usePromotionsStore((s) => s.addCoupon);
  const toggleCoupon = usePromotionsStore((s) => s.toggleCoupon);
  const deleteCoupon = usePromotionsStore((s) => s.deleteCoupon);

  // Coupon form
  const [cpnCode, setCpnCode] = useState("");
  const [cpnPercent, setCpnPercent] = useState("15");
  const [cpnDescEs, setCpnDescEs] = useState("");
  const [cpnDescEn, setCpnDescEn] = useState("");

  // Banner form
  const [bnrTitleEs, setBnrTitleEs] = useState("");
  const [bnrTitleEn, setBnrTitleEn] = useState("");
  const [bnrSubEs, setBnrSubEs] = useState("");
  const [bnrSubEn, setBnrSubEn] = useState("");
  const [bnrCode, setBnrCode] = useState("ATELIER15");
  const [bnrCategory, setBnrCategory] = useState<CategorySlug>("living");
  const [bnrImage, setBnrImage] = useState(
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85"
  );
  const [uploadStats, setUploadStats] = useState<string | null>(null);

  const handleBannerImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await compressImageFile(file, 1400, 0.82);
    setBnrImage(res.dataUrl);
    setUploadStats(`${res.originalKb} KB → ${res.compressedKb} KB (WebP)`);
  };

  const handleAddBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bnrTitleEs.trim() || !bnrTitleEn.trim()) return;
    addBanner({
      id: `bnr-${crypto.randomUUID().slice(0, 8)}`,
      title: { es: bnrTitleEs.trim(), en: bnrTitleEn.trim() },
      subtitle: {
        es: bnrSubEs.trim() || "Promoción por tiempo limitado",
        en: bnrSubEn.trim() || "Limited-time editorial offer",
      },
      badge: {
        es: `CAMPAÑA · ${bnrCode.toUpperCase()}`,
        en: `CAMPAIGN · ${bnrCode.toUpperCase()}`,
      },
      image: bnrImage,
      couponCode: bnrCode.trim().toUpperCase(),
      discountPercent: 15,
      ctaLabel: {
        es: `Explorar ${t.categories[bnrCategory]}`,
        en: `Explore ${t.categories[bnrCategory]}`,
      },
      targetCategory: bnrCategory,
      active: true,
    });
    setBnrTitleEs("");
    setBnrTitleEn("");
    setBnrSubEs("");
    setBnrSubEn("");
    setUploadStats(null);
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cpnCode.trim()) return;
    addCoupon({
      id: `cpn-${crypto.randomUUID().slice(0, 8)}`,
      code: cpnCode.trim().toUpperCase(),
      discountPercent: Math.min(80, Math.max(1, Number(cpnPercent) || 10)),
      active: true,
      description: {
        es: cpnDescEs.trim() || `${cpnPercent}% de descuento`,
        en: cpnDescEn.trim() || `${cpnPercent}% discount`,
      },
    });
    setCpnCode("");
    setCpnDescEs("");
    setCpnDescEn("");
  };

  return (
    <div className="space-y-8">
      {/* 1. Top Announcement Bar Control */}
      <section className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E2DA] pb-4">
          <div className="flex items-center gap-2.5">
            <Megaphone className="h-5 w-5 text-[#C67D53]" />
            <h2 className="font-serif text-xl font-medium text-[#1C1917]">
              {locale === "es"
                ? "Barra Superior de Anuncios"
                : "Top Announcement Bar"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() =>
              updateAnnouncement({ active: !announcement.active })
            }
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
              announcement.active
                ? "bg-emerald-900/10 text-emerald-800 border border-emerald-800/20"
                : "bg-[#E7E2DA] text-[#78716C]"
            }`}
          >
            {announcement.active ? (
              <>
                <Eye className="h-3.5 w-3.5" />
                {locale === "es" ? "Visible en Tienda" : "Live on Store"}
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                {locale === "es" ? "Oculta" : "Hidden"}
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Texto Anuncio (ES)"
            value={announcement.text.es}
            onChange={(e) =>
              updateAnnouncement({
                text: { ...announcement.text, es: e.target.value },
              })
            }
          />
          <Input
            label="Announcement Text (EN)"
            value={announcement.text.en}
            onChange={(e) =>
              updateAnnouncement({
                text: { ...announcement.text, en: e.target.value },
              })
            }
          />
          <Input
            label="Badge (ES)"
            value={announcement.badgeText.es}
            onChange={(e) =>
              updateAnnouncement({
                badgeText: { ...announcement.badgeText, es: e.target.value },
              })
            }
          />
          <Input
            label="Badge (EN)"
            value={announcement.badgeText.en}
            onChange={(e) =>
              updateAnnouncement({
                badgeText: { ...announcement.badgeText, en: e.target.value },
              })
            }
          />
          <Input
            label={locale === "es" ? "Código Destacado" : "Featured Code"}
            value={announcement.couponCode}
            onChange={(e) =>
              updateAnnouncement({
                couponCode: e.target.value.toUpperCase(),
              })
            }
          />
        </div>
      </section>

      {/* 2. Promotional Campaign Banners */}
      <section className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5 border-b border-[#E7E2DA] pb-4">
          <Sparkles className="h-5 w-5 text-[#C67D53]" />
          <h2 className="font-serif text-xl font-medium text-[#1C1917]">
            {locale === "es"
              ? "Banners Promocionales en Portada"
              : "Storefront Promotional Banners"}
          </h2>
        </div>

        <form onSubmit={handleAddBanner} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Título Campaña (ES)"
              required
              value={bnrTitleEs}
              onChange={(e) => setBnrTitleEs(e.target.value)}
              placeholder="Ej. Noches de Diseño: -20% en Iluminación"
            />
            <Input
              label="Campaign Title (EN)"
              required
              value={bnrTitleEn}
              onChange={(e) => setBnrTitleEn(e.target.value)}
              placeholder="e.g. Design Nights: -20% Off Lighting"
            />
            <div>
              <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                Subtítulo (ES)
              </label>
              <textarea
                rows={3}
                value={bnrSubEs}
                onChange={(e) => setBnrSubEs(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E7E2DA] bg-white p-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                Subtitle (EN)
              </label>
              <textarea
                rows={3}
                value={bnrSubEn}
                onChange={(e) => setBnrSubEn(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E7E2DA] bg-white p-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end">
            <Input
              label={locale === "es" ? "Cupón asociado" : "Promo Code"}
              value={bnrCode}
              onChange={(e) => setBnrCode(e.target.value.toUpperCase())}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                {locale === "es" ? "Categoría destino" : "Target Category"}
              </label>
              <select
                value={bnrCategory}
                onChange={(e) =>
                  setBnrCategory(e.target.value as CategorySlug)
                }
                className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917]"
              >
                {(
                  [
                    "all",
                    "living",
                    "dining",
                    "bedroom",
                    "office",
                    "outdoor",
                    "lighting",
                    "decor",
                  ] as const
                ).map((slug) => (
                  <option key={slug} value={slug}>
                    {t.categories[slug]}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C67D53] bg-[#FAF8F5] px-4 text-xs font-semibold text-[#C67D53] hover:bg-[#C67D53]/10">
              <Upload className="h-4 w-4" />
              {locale === "es" ? "Subir Imagen (Auto-WebP)" : "Upload Image (Auto-WebP)"}
              <input
                type="file"
                accept="image/*"
                onChange={handleBannerImageUpload}
                className="hidden"
              />
            </label>
          </div>

          {uploadStats && (
            <p className="text-xs font-medium text-emerald-700">
              Optimización lista para Supabase Storage: {uploadStats}
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" variant="terracotta" size="md">
              <Plus className="h-4 w-4" />
              {locale === "es" ? "Publicar Banner" : "Publish Banner"}
            </Button>
          </div>
        </form>

        {/* Active Banners List */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {banners.map((b) => (
            <div
              key={b.id}
              className="flex items-center gap-4 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-3.5"
            >
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                <Image
                  src={b.image}
                  alt={localize(b.title)}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-sm font-medium text-[#1C1917]">
                  {localize(b.title)}
                </p>
                <p className="mt-0.5 text-xs text-[#78716C]">
                  {b.couponCode} · {t.categories[b.targetCategory]}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <Badge variant={b.active ? "success" : "outline"}>
                    {b.active
                      ? locale === "es"
                        ? "Activo"
                        : "Active"
                      : locale === "es"
                        ? "Pausado"
                        : "Paused"}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => updateBanner(b.id, { active: !b.active })}
                  className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] cursor-pointer"
                >
                  {b.active ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => deleteBanner(b.id)}
                  className="rounded-full p-2 text-[#78716C] hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Discount Coupons */}
      <section className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5 border-b border-[#E7E2DA] pb-4">
          <Tag className="h-5 w-5 text-[#C67D53]" />
          <h2 className="font-serif text-xl font-medium text-[#1C1917]">
            {locale === "es"
              ? "Cupones de Descuento"
              : "Discount Promo Codes"}
          </h2>
        </div>

        <form
          onSubmit={handleAddCoupon}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end"
        >
          <Input
            label={locale === "es" ? "Código" : "Code"}
            required
            value={cpnCode}
            onChange={(e) => setCpnCode(e.target.value.toUpperCase())}
            placeholder="VIP20"
          />
          <Input
            label="%"
            type="number"
            required
            value={cpnPercent}
            onChange={(e) => setCpnPercent(e.target.value)}
          />
          <Input
            label="Descripción (ES)"
            value={cpnDescEs}
            onChange={(e) => setCpnDescEs(e.target.value)}
          />
          <Input
            label="Description (EN)"
            value={cpnDescEn}
            onChange={(e) => setCpnDescEn(e.target.value)}
          />
          <Button type="submit" variant="primary" size="md">
            <Plus className="h-4 w-4" />
            {t.admin.save}
          </Button>
        </form>

        <div className="divide-y divide-[#E7E2DA]/70">
          {coupons.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div>
                <span className="font-mono text-sm font-semibold text-[#C67D53]">
                  {c.code}
                </span>
                <span className="ml-2 text-xs font-semibold text-[#1C1917]">
                  (-{c.discountPercent}%)
                </span>
                <p className="text-xs text-[#78716C]">
                  {localize(c.description)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCoupon(c.id)}
                  className="cursor-pointer"
                >
                  <Badge variant={c.active ? "success" : "outline"}>
                    {c.active
                      ? locale === "es"
                        ? "Activo"
                        : "Active"
                      : locale === "es"
                        ? "Inactivo"
                        : "Inactive"}
                  </Badge>
                </button>
                <button
                  type="button"
                  onClick={() => deleteCoupon(c.id)}
                  className="rounded-full p-2 text-[#78716C] hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
