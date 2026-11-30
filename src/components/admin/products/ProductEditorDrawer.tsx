"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { VariantImageManager } from "@/components/admin/products/VariantImageManager";
import { slugify } from "@/lib/utils";
import type { CategorySlug, Product, ProductVariant } from "@/types";

interface ProductEditorDrawerProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (product: Product, isEdit: boolean) => void;
}

const DEFAULT_IMG =
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85";

export function ProductEditorDrawer({
  open,
  editingProduct,
  onClose,
  onSave,
}: ProductEditorDrawerProps) {
  const { locale, t } = useTranslation();

  const [nameEs, setNameEs] = useState(editingProduct?.name.es ?? "");
  const [nameEn, setNameEn] = useState(editingProduct?.name.en ?? "");
  const [descEs, setDescEs] = useState(editingProduct?.description.es ?? "");
  const [descEn, setDescEn] = useState(editingProduct?.description.en ?? "");
  const [category, setCategory] = useState<Exclude<CategorySlug, "all">>(
    editingProduct?.category ?? "living"
  );
  const [price, setPrice] = useState(
    editingProduct ? String(editingProduct.price) : "890"
  );
  const [compareAtPrice, setCompareAtPrice] = useState(
    editingProduct?.compareAtPrice ? String(editingProduct.compareAtPrice) : ""
  );
  const [heightCm, setHeightCm] = useState(
    editingProduct ? String(editingProduct.dimensions.heightCm) : "75"
  );
  const [widthCm, setWidthCm] = useState(
    editingProduct ? String(editingProduct.dimensions.widthCm) : "180"
  );
  const [depthCm, setDepthCm] = useState(
    editingProduct ? String(editingProduct.dimensions.depthCm) : "90"
  );
  const [materialsEs, setMaterialsEs] = useState(
    editingProduct?.materials.es ?? "Roble europeo, lino belga"
  );
  const [materialsEn, setMaterialsEn] = useState(
    editingProduct?.materials.en ?? "European oak, Belgian linen"
  );

  const initialGallery = editingProduct
    ? Array.from(
        new Set([
          ...editingProduct.images,
          ...editingProduct.variants.map((v) => v.image),
        ])
      ).filter(Boolean)
    : [DEFAULT_IMG];

  const [galleryImages, setGalleryImages] = useState<string[]>(initialGallery);
  const [variants, setVariants] = useState<ProductVariant[]>(
    editingProduct?.variants.length
      ? editingProduct.variants
      : [
          {
            id: `v-${crypto.randomUUID().slice(0, 8)}`,
            name: { es: "Lino Arena", en: "Sand Linen" },
            colorHex: "#D9CFC1",
            image: DEFAULT_IMG,
            stock: 10,
          },
        ]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalGallery =
      galleryImages.length > 0 ? galleryImages : [DEFAULT_IMG];
    const finalVariants = variants.map((v) => ({
      ...v,
      image: v.image || finalGallery[0],
    }));

    const payload: Product = {
      id: editingProduct?.id ?? `prod-${crypto.randomUUID().slice(0, 8)}`,
      slug: editingProduct?.slug ?? slugify(nameEn || nameEs || "piece"),
      name: { es: nameEs.trim(), en: nameEn.trim() },
      description: { es: descEs.trim(), en: descEn.trim() },
      category,
      price: Number(price) || 0,
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
      dimensions: {
        heightCm: Number(heightCm) || 75,
        widthCm: Number(widthCm) || 120,
        depthCm: Number(depthCm) || 80,
      },
      materials: { es: materialsEs.trim(), en: materialsEn.trim() },
      rating: editingProduct?.rating ?? 4.9,
      reviewCount: editingProduct?.reviewCount ?? 1,
      images: finalGallery,
      variants: finalVariants,
      isFeatured: editingProduct?.isFeatured ?? false,
      isNew: editingProduct?.isNew ?? true,
      active: editingProduct?.active ?? true,
    };

    onSave(payload, Boolean(editingProduct));
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/60 backdrop-blur-sm"
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-3xl overflow-y-auto border-l border-[#E7E2DA] bg-[#FAF8F5] p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-4">
              <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                {editingProduct ? t.admin.editProduct : t.admin.newProduct}
              </h2>
              <button
                type="button"
                aria-label={t.nav.close}
                onClick={onClose}
                className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Nombre (ES)"
                  required
                  value={nameEs}
                  onChange={(e) => setNameEs(e.target.value)}
                />
                <Input
                  label="Name (EN)"
                  required
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                    Descripción completa (ES)
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={descEs}
                    onChange={(e) => setDescEs(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E2DA] bg-white p-3 text-sm leading-relaxed text-[#1C1917] focus:border-[#C67D53] focus:outline-none focus:ring-2 focus:ring-[#C67D53]/20"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                    Full Description (EN)
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={descEn}
                    onChange={(e) => setDescEn(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E2DA] bg-white p-3 text-sm leading-relaxed text-[#1C1917] focus:border-[#C67D53] focus:outline-none focus:ring-2 focus:ring-[#C67D53]/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                    {locale === "es" ? "Categoría" : "Category"}
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(
                        e.target.value as Exclude<CategorySlug, "all">
                      )
                    }
                    className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917]"
                  >
                    {(
                      [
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
                <Input
                  label="Precio (USD)"
                  type="number"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
                <Input
                  label={locale === "es" ? "Precio Anterior" : "Compare At"}
                  type="number"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Input
                  label="Alto (cm)"
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                />
                <Input
                  label="Ancho (cm)"
                  type="number"
                  value={widthCm}
                  onChange={(e) => setWidthCm(e.target.value)}
                />
                <Input
                  label="Prof. (cm)"
                  type="number"
                  value={depthCm}
                  onChange={(e) => setDepthCm(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Materiales (ES)"
                  value={materialsEs}
                  onChange={(e) => setMaterialsEs(e.target.value)}
                />
                <Input
                  label="Materials (EN)"
                  value={materialsEn}
                  onChange={(e) => setMaterialsEn(e.target.value)}
                />
              </div>

              <VariantImageManager
                galleryImages={galleryImages}
                setGalleryImages={setGalleryImages}
                variants={variants}
                setVariants={setVariants}
                isCreating={!editingProduct}
              />

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E7E2DA]">
                <Button type="button" variant="ghost" onClick={onClose}>
                  {t.admin.cancel}
                </Button>
                <Button type="submit" variant="terracotta">
                  {t.admin.save}
                </Button>
              </div>
            </form>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
