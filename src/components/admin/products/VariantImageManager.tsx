"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Palette, Plus, Trash2, Upload, X } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { compressImageFile } from "@/lib/imageOptimizer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import type { ProductVariant } from "@/types";

interface VariantImageManagerProps {
  galleryImages: string[];
  setGalleryImages: React.Dispatch<React.SetStateAction<string[]>>;
  variants: ProductVariant[];
  setVariants: React.Dispatch<React.SetStateAction<ProductVariant[]>>;
  isCreating: boolean;
}

export function VariantImageManager({
  galleryImages,
  setGalleryImages,
  variants,
  setVariants,
  isCreating,
}: VariantImageManagerProps) {
  const { locale } = useTranslation();
  const [urlInput, setUrlInput] = useState("");
  const [compressionInfo, setCompressionInfo] = useState<string | null>(null);
  const [detectedColors, setDetectedColors] = useState<Record<string, string>>(
    {}
  );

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

    if (newImages.length > 0 && variants.length === 1 && isCreating) {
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
    const fallbackImg =
      galleryImages[variants.length % Math.max(1, galleryImages.length)] ||
      galleryImages[0] ||
      "";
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

  return (
    <div className="space-y-5">
      {/* Gallery Uploader */}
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

      {/* Variants Color-to-Photo Mapping */}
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
          <Button type="button" variant="outline" size="sm" onClick={addVariant}>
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
                        updateVariantField(v.id, { colorHex: e.target.value })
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
    </div>
  );
}
