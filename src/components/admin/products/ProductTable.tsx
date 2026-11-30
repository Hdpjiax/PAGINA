"use client";

import React from "react";
import Image from "next/image";
import { Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductTableProps {
  products: Product[];
  onToggleActive: (id: string) => void;
  onEdit: (product: Product) => void;
  onRequestDelete: (product: Product) => void;
}

export function ProductTable({
  products,
  onToggleActive,
  onEdit,
  onRequestDelete,
}: ProductTableProps) {
  const { locale, t, localize } = useTranslation();

  return (
    <div className="overflow-x-auto rounded-3xl border border-[#E7E2DA] bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-[#E7E2DA] bg-[#F3EFE9]/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
          <tr>
            <th className="px-5 py-4">{locale === "es" ? "Pieza" : "Piece"}</th>
            <th className="px-5 py-4">{locale === "es" ? "Categoría" : "Category"}</th>
            <th className="px-5 py-4">{locale === "es" ? "Precio" : "Price"}</th>
            <th className="px-5 py-4">Stock</th>
            <th className="px-5 py-4">{t.admin.status}</th>
            <th className="px-5 py-4 text-right">
              {locale === "es" ? "Acciones" : "Actions"}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E7E2DA]/70">
          {products.map((p) => {
            const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
            const thumb = p.images[0] || "";
            return (
              <tr key={p.id} className="hover:bg-[#FAF8F5]/70 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                      {thumb && (
                        <Image
                          src={thumb}
                          alt={localize(p.name)}
                          fill
                          unoptimized={thumb.startsWith("data:")}
                          sizes="48px"
                          className="object-cover"
                        />
                      )}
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
                      onClick={() => onToggleActive(p.id)}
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
                      onClick={() => onEdit(p)}
                      className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] hover:text-[#1C1917] cursor-pointer"
                      title={t.admin.editProduct}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(p)}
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
  );
}
