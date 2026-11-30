"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  Upload,
  Palette,
} from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { compressImageFile } from "@/lib/imageOptimizer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { cn, formatPrice, slugify } from "@/lib/utils";
import type { CategorySlug, Product, ProductVariant } from "@/types";

export function AdminProducts() {
  const { locale, t, localize } = useTranslation();
  const products = useCatalogStore((s) => s.products);
  const addProduct = useCatalogStore((s) => s.addProduct);
  const updateProduct = useCatalogStore((s) => s.updateProduct);
  const deleteProduct = useCatalogStore((s) => s.deleteProduct);
  const toggleProductActive = useCatalogStore((s) => s.toggleProductActive);

  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState<CategorySlug>("all");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [nameEs, setNameEs] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [descEs, setDescEs] = useState("");
  const [descEn, setDescEn] = useState("");
  const [category, setCategory] =
    useState<Exclude<CategorySlug, "all">>("living");
  const [price, setPrice] = useState("890");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [heightCm, setHeightCm] = useState("75");
  const [widthCm, setWidthCm] = useState("180");
  const [depthCm, setDepthCm] = useState("90");
  const [materialsEs, setMaterialsEs] = useState("Roble europeo, lino belga");
  const [materialsEn, setMaterialsEn] = useState("European oak, Belgian linen");

  // Gallery & compression state
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [compressionInfo, setCompressionInfo] = useState<string | null>(null);
  const [detectedColors, setDetectedColors] = useState<Record<string, string>>(
    {}
  );

  // Multiple variants with color-to-photo assignment
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = catFilter === "all" || p.category === catFilter;
      const matchesQuery =
        !q ||
        p.name.es.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, query, catFilter]);

  const openCreate = () => {
    const defaultImg =
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85";
    setEditingProduct(null);
    setNameEs("");
    setNameEn("");
    setDescEs("");
    setDescEn("");
    setCategory("living");
    setPrice("890");
    setCompareAtPrice("");
    setHeightCm("75");
    setWidthCm("180");
    setDepthCm("90");
    setMaterialsEs("Roble europeo, lino belga");
    setMaterialsEn("European oak, Belgian linen");
    setGalleryImages([defaultImg]);
    setUrlInput("");
    setCompressionInfo(null);
    setDetectedColors({});
    setVariants([
      {
        id: `v-${crypto.randomUUID().slice(0, 8)}`,
        name: { es: "Lino Arena", en: "Sand Linen" },
        colorHex: "#D9CFC1",
        image: defaultImg,
        stock: 10,
      },
    ]);
    setIsModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setNameEs(p.name.es);
    setNameEn(p.name.en);
    setDescEs(p.description.es);
    setDescEn(p.description.en);
    setCategory(p.category);
    setPrice(String(p.price));
    setCompareAtPrice(p.compareAtPrice ? String(p.compareAtPrice) : "");
    setHeightCm(String(p.dimensions.heightCm));
    setWidthCm(String(p.dimensions.widthCm));
    setDepthCm(String(p.dimensions.depthCm));
    setMaterialsEs(p.materials.es);
    setMaterialsEn(p.materials.en);
    const mergedImgs = Array.from(
      new Set([...p.images, ...p.variants.map((v) => v.image)])
    ).filter(Boolean);
    setGalleryImages(mergedImgs);
    setUrlInput("");
    setCompressionInfo(null);
    setDetectedColors({});
    setVariants(
      p.variants.length > 0
        ? p.variants
        : [
            {
              id: `v-${crypto.randomUUID().slice(0, 8)}`,
              name: { es: "Estándar", en: "Standard" },
              colorHex: "#C67D53",
              image: mergedImgs[0] || "",
              stock: 10,
            },
          ]
    );
    setIsModalOpen(true);
  };

  const handleLocalFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    let totalOrig = 0;
    let totalComp = 0;
    const newImages: string[] = [];
    const newColors: Record<string, string> = {};

    for (const file of files) {
      const res = await compressImageFile(file, 1200, 0.82);
      totalOrig += res.originalKb;
      totalComp += res.compressedKb;
      newImages.push(res.dataUrl);
      newColors[res.dataUrl] = res.dominantHex;
    }

    setGalleryImages((prev) => [...prev, ...newImages]);
    setDetectedColors((prev) => ({ ...prev, ...newColors }));

    // Auto-create or assign variant color if user uploaded a fresh photo
    if (newImages.length > 0 && variants.length === 1 && !editingProduct) {
      const firstImg = newImages[0];
      setVariants((prev) =>
        prev.map((v, idx) =>
          idx === 0
            ? {
                ...v,
                image: firstImg,
                colorHex: newColors[firstImg] || v.colorHex,
              }
            : v
        )
      );
    }

    const savings =
      totalOrig > 0
        ? Math.max(0, Math.round(((totalOrig - totalComp) / totalOrig) * 100))
        : 0;

    setCompressionInfo(
      locale === "es"
        ? `Optimizado para Supabase Storage: ${totalOrig} KB → ${totalComp} KB (-${savings}% WebP)`
        : `Optimized for Supabase Storage: ${totalOrig} KB → ${totalComp} KB (-${savings}% WebP)`
    );
    e.target.value = "";
  };

  const handleAddImageUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setGalleryImages((prev) =>
      prev.includes(trimmed) ? prev : [...prev, trimmed]
    );
    setUrlInput("");
  };

  const removeImageFromGallery = (imgUrl: string) => {
    setGalleryImages((prev) => {
      const next = prev.filter((u) => u !== imgUrl);
      setVariants((vPrev) =>
        vPrev.map((v) =>
          v.image === imgUrl ? { ...v, image: next[0] || "" } : v
        )
      );
      return next;
    });
  };

  const addVariant = () => {
    const fallbackImg = galleryImages[variants.length % Math.max(1, galleryImages.length)] || galleryImages[0] || "";
    const autoColor = detectedColors[fallbackImg] || "#C67D53";
    setVariants((prev) => [
      ...prev,
      {
        id: `v-${crypto.randomUUID().slice(0, 8)}`,
        name: {
          es: `Acabado ${prev.length + 1}`,
          en: `Finish ${prev.length + 1}`,
        },
        colorHex: autoColor,
        image: fallbackImg,
        stock: 8,
      },
    ]);
  };

  const updateVariantField = (
    id: string,
    updates: Partial<ProductVariant>
  ) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, ...updates } : v))
    );
  };

  const removeVariant = (id: string) => {
    if (variants.length <= 1) return;
    setVariants((prev) => prev.filter((v) => v.id !== id));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const fallbackImg =
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85";
    const finalGallery =
      galleryImages.length > 0 ? galleryImages : [fallbackImg];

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

    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
    } else {
      addProduct(payload);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="w-full sm:max-w-xs">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as CategorySlug)}
            className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-4 text-xs font-semibold uppercase tracking-wider text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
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

        <Button variant="terracotta" size="md" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          {t.admin.newProduct}
        </Button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-3xl border border-[#E7E2DA] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E7E2DA] bg-[#F3EFE9]/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
            <tr>
              <th className="px-5 py-4">
                {locale === "es" ? "Pieza" : "Piece"}
              </th>
              <th className="px-5 py-4">
                {locale === "es" ? "Categoría" : "Category"}
              </th>
              <th className="px-5 py-4">
                {locale === "es" ? "Precio" : "Price"}
              </th>
              <th className="px-5 py-4">Stock</th>
              <th className="px-5 py-4">{t.admin.status}</th>
              <th className="px-5 py-4 text-right">
                {locale === "es" ? "Acciones" : "Actions"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E2DA]/70">
            {filtered.map((p) => {
              const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr
                  key={p.id}
                  className="hover:bg-[#FAF8F5]/70 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                        <Image
                          src={p.images[0]}
                          alt={localize(p.name)}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-serif font-medium text-[#1C1917]">
                          {localize(p.name)}
                        </p>
                        <div className="mt-1 flex items-center gap-1">
                          {p.variants.map((v) => (
                            <span
                              key={v.id}
                              className="h-3 w-3 rounded-full border border-black/15"
                              style={{ backgroundColor: v.colorHex }}
                              title={localize(v.name)}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#78716C]">
                    {t.categories[p.category]}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-[#1C1917]">
                    {formatPrice(p.price, locale)}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      variant={
                        totalStock === 0
                          ? "danger"
                          : totalStock <= 5
                            ? "warning"
                            : "success"
                      }
                    >
                      {totalStock}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge variant={p.active ? "success" : "outline"}>
                      {p.active
                        ? locale === "es"
                          ? "Activo"
                          : "Active"
                        : locale === "es"
                          ? "Oculto"
                          : "Hidden"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleProductActive(p.id)}
                        className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] hover:text-[#1C1917] cursor-pointer"
                        title="Toggle visibility"
                      >
                        {p.active ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] hover:text-[#1C1917] cursor-pointer"
                        title={t.admin.editProduct}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProduct(p.id)}
                        className="rounded-full p-2 text-[#78716C] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        title={t.admin.delete}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-sm"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#E7E2DA] bg-[#FAF8F5] p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-4">
              <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                {editingProduct ? t.admin.editProduct : t.admin.newProduct}
              </h2>
              <button
                type="button"
                aria-label={t.nav.close}
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-6">
              {/* Titles */}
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

              {/* Full Multi-line Descriptions */}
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
                    placeholder="Describe materiales, acabados y sensación arquitectónica..."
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
                    placeholder="Describe materials, joinery, and editorial details..."
                    className="w-full rounded-xl border border-[#E7E2DA] bg-white p-3 text-sm leading-relaxed text-[#1C1917] focus:border-[#C67D53] focus:outline-none focus:ring-2 focus:ring-[#C67D53]/20"
                  />
                </div>
              </div>

              {/* Price & Category */}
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

              {/* Dimensions & Materials */}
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

              {/* Image Upload from Computer (Auto-Compressed WebP for Supabase) + URL */}
              <div className="rounded-2xl border border-[#E7E2DA] bg-white p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
                    {locale === "es"
                      ? "Galería de Imágenes (Equipo o URL)"
                      : "Image Gallery (Local Upload or URL)"}
                  </p>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-semibold text-[#FAF8F5] hover:bg-[#C67D53] transition-colors">
                    <Upload className="h-3.5 w-3.5" />
                    {locale === "es"
                      ? "Subir desde equipo (Auto-WebP)"
                      : "Upload from device (Auto-WebP)"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleLocalFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {compressionInfo && (
                  <p className="rounded-xl bg-emerald-900/10 px-3 py-2 text-xs font-medium text-emerald-800">
                    ✓ {compressionInfo}
                  </p>
                )}

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="h-10 flex-1 rounded-xl border border-[#E7E2DA] px-3 text-xs text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleAddImageUrl}
                  >
                    + URL
                  </Button>
                </div>

                {galleryImages.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {galleryImages.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl.slice(0, 32)}-${idx}`}
                        className="group relative h-20 w-20 overflow-hidden rounded-xl border border-[#E7E2DA] bg-[#E7E2DA]"
                      >
                        <Image
                          src={imgUrl}
                          alt={`Gallery ${idx + 1}`}
                          fill
                          sizes="80px"
                          unoptimized={imgUrl.startsWith("data:")}
                          className="object-cover"
                        />
                        {detectedColors[imgUrl] && (
                          <span
                            title={`Color detectado: ${detectedColors[imgUrl]}`}
                            className="absolute bottom-1 left-1 h-4 w-4 rounded-full border border-white shadow"
                            style={{ backgroundColor: detectedColors[imgUrl] }}
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => removeImageFromGallery(imgUrl)}
                          className="absolute top-1 right-1 rounded-full bg-[#1C1917]/80 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Multiple Color Variants Assigned to Photos */}
              <div className="rounded-2xl border border-[#E7E2DA] bg-white p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Palette className="h-4 w-4 text-[#C67D53]" />
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
                      {locale === "es"
                        ? "Variantes de Color & Foto Asignada"
                        : "Color Variants & Assigned Photo"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addVariant}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {locale === "es" ? "Agregar Color" : "Add Color"}
                  </Button>
                </div>

                <div className="space-y-4">
                  {variants.map((v, vIdx) => (
                    <div
                      key={v.id}
                      className="rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-3.5 space-y-3"
                    >
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 items-end">
                        <div className="sm:col-span-4">
                          <Input
                            label={`Color ${vIdx + 1} (ES)`}
                            value={v.name.es}
                            onChange={(e) =>
                              updateVariantField(v.id, {
                                name: { ...v.name, es: e.target.value },
                              })
                            }
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <Input
                            label="Color (EN)"
                            value={v.name.en}
                            onChange={(e) =>
                              updateVariantField(v.id, {
                                name: { ...v.name, en: e.target.value },
                              })
                            }
                          />
                        </div>
                        <div className="sm:col-span-2 flex flex-col gap-1.5">
                          <label className="text-[11px] font-medium uppercase tracking-wider text-[#78716C]">
                            Hex
                          </label>
                          <div className="flex h-11 items-center gap-1.5 rounded-xl border border-[#E7E2DA] bg-white px-2">
                            <input
                              type="color"
                              value={v.colorHex}
                              onChange={(e) =>
                                updateVariantField(v.id, {
                                  colorHex: e.target.value,
                                })
                              }
                              className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                            />
                            <span className="text-[11px] font-mono text-[#78716C]">
                              {v.colorHex}
                            </span>
                          </div>
                        </div>
                        <div className="sm:col-span-2 flex items-end gap-1.5">
                          <Input
                            label="Stock"
                            type="number"
                            value={String(v.stock)}
                            onChange={(e) =>
                              updateVariantField(v.id, {
                                stock: Number(e.target.value) || 0,
                              })
                            }
                          />
                          {variants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeVariant(v.id)}
                              className="mb-2 rounded-full p-2 text-[#78716C] hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Assign Photo to this Color Variant */}
                      {galleryImages.length > 0 && (
                        <div>
                          <p className="text-[11px] font-medium text-[#78716C] mb-1.5">
                            {locale === "es"
                              ? "Asignar foto a este color (clic para seleccionar):"
                              : "Assign photo to this color (click to select):"}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {galleryImages.map((imgUrl, idx) => {
                              const selected = v.image === imgUrl;
                              return (
                                <button
                                  key={`${v.id}-img-${idx}`}
                                  type="button"
                                  onClick={() => {
                                    const autoHex = detectedColors[imgUrl];
                                    updateVariantField(v.id, {
                                      image: imgUrl,
                                      ...(autoHex ? { colorHex: autoHex } : {}),
                                    });
                                  }}
                                  className={cn(
                                    "relative h-12 w-12 overflow-hidden rounded-lg border-2 transition-all cursor-pointer",
                                    selected
                                      ? "border-[#C67D53] scale-105 ring-2 ring-[#C67D53]/30"
                                      : "border-transparent opacity-65 hover:opacity-100"
                                  )}
                                >
                                  <Image
                                    src={imgUrl}
                                    alt=""
                                    fill
                                    sizes="48px"
                                    unoptimized={imgUrl.startsWith("data:")}
                                    className="object-cover"
                                  />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E7E2DA]">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsModalOpen(false)}
                >
                  {t.admin.cancel}
                </Button>
                <Button type="submit" variant="terracotta">
                  {t.admin.save}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
