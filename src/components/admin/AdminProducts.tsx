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
} from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { formatPrice, slugify } from "@/lib/utils";
import type { CategorySlug, Product } from "@/types";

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
  const [imageUrls, setImageUrls] = useState(
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85"
  );
  const [variantNameEs, setVariantNameEs] = useState("Lino Arena");
  const [variantNameEn, setVariantNameEn] = useState("Sand Linen");
  const [variantHex, setVariantHex] = useState("#D9CFC1");
  const [variantStock, setVariantStock] = useState("10");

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
    setImageUrls(
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85"
    );
    setVariantNameEs("Lino Arena");
    setVariantNameEn("Sand Linen");
    setVariantHex("#D9CFC1");
    setVariantStock("10");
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
    setImageUrls(p.images.join("\n"));
    const v = p.variants[0];
    setVariantNameEs(v?.name.es ?? "Estándar");
    setVariantNameEn(v?.name.en ?? "Standard");
    setVariantHex(v?.colorHex ?? "#C67D53");
    setVariantStock(String(v?.stock ?? 10));
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedImages = imageUrls
      .split("\n")
      .map((u) => u.trim())
      .filter(Boolean);
    const primaryImg =
      parsedImages[0] ||
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=85";

    const payload: Product = {
      id: editingProduct?.id ?? `prod-${Date.now()}`,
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
      images: parsedImages.length > 0 ? parsedImages : [primaryImg],
      variants:
        editingProduct && editingProduct.variants.length > 0
          ? [
              {
                ...editingProduct.variants[0],
                name: { es: variantNameEs.trim(), en: variantNameEn.trim() },
                colorHex: variantHex,
                image: primaryImg,
                stock: Number(variantStock) || 0,
              },
              ...editingProduct.variants.slice(1),
            ]
          : [
              {
                id: `v-${Date.now()}`,
                name: { es: variantNameEs.trim(), en: variantNameEn.trim() },
                colorHex: variantHex,
                image: primaryImg,
                stock: Number(variantStock) || 0,
              },
            ],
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

  const previewUrls = imageUrls
    .split("\n")
    .map((u) => u.trim())
    .filter((u) => u.startsWith("http"));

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
              <th className="px-5 py-4">{locale === "es" ? "Pieza" : "Piece"}</th>
              <th className="px-5 py-4">{locale === "es" ? "Categoría" : "Category"}</th>
              <th className="px-5 py-4">{locale === "es" ? "Precio" : "Price"}</th>
              <th className="px-5 py-4">Stock</th>
              <th className="px-5 py-4">{t.admin.status}</th>
              <th className="px-5 py-4 text-right">{locale === "es" ? "Acciones" : "Actions"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E2DA]/70">
            {filtered.map((p) => {
              const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <tr key={p.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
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
                        <p className="text-xs text-[#78716C]">
                          {p.dimensions.heightCm}×{p.dimensions.widthCm}×{p.dimensions.depthCm} cm
                        </p>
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
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#E7E2DA] bg-[#FAF8F5] p-6 sm:p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-4">
              <h2 className="font-serif text-2xl font-medium text-[#1C1917]">
                {editingProduct ? t.admin.editProduct : t.admin.newProduct}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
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
                <Input
                  label="Descripción (ES)"
                  required
                  value={descEs}
                  onChange={(e) => setDescEs(e.target.value)}
                />
                <Input
                  label="Description (EN)"
                  required
                  value={descEn}
                  onChange={(e) => setDescEn(e.target.value)}
                />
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

              {/* Variant */}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Input
                  label="Variante (ES)"
                  value={variantNameEs}
                  onChange={(e) => setVariantNameEs(e.target.value)}
                />
                <Input
                  label="Variant (EN)"
                  value={variantNameEn}
                  onChange={(e) => setVariantNameEn(e.target.value)}
                />
                <Input
                  label="Color Hex"
                  value={variantHex}
                  onChange={(e) => setVariantHex(e.target.value)}
                />
                <Input
                  label="Stock"
                  type="number"
                  value={variantStock}
                  onChange={(e) => setVariantStock(e.target.value)}
                />
              </div>

              {/* Image URLs with Instant Preview */}
              <div>
                <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                  {locale === "es"
                    ? "URLs de Imágenes (una por línea)"
                    : "Image URLs (one per line)"}
                </label>
                <textarea
                  rows={3}
                  value={imageUrls}
                  onChange={(e) => setImageUrls(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E7E2DA] bg-white p-3 text-xs text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
                />
                {previewUrls.length > 0 && (
                  <div className="mt-2 flex gap-2 overflow-x-auto">
                    {previewUrls.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E7E2DA] bg-[#E7E2DA]"
                      >
                        <Image
                          src={url}
                          alt="Preview"
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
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
