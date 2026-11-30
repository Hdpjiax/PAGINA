"use client";

import React, { useState } from "react";
import { ArrowUp, ArrowDown, Eye, EyeOff, Plus, Check } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import type { Category, CategorySlug } from "@/types";

export function AdminCategories() {
  const { locale, t, localize } = useTranslation();
  const categories = useCatalogStore((s) => s.categories);
  const addCategory = useCatalogStore((s) => s.addCategory);
  const updateCategory = useCatalogStore((s) => s.updateCategory);
  const reorderCategories = useCatalogStore((s) => s.reorderCategories);

  const [newEs, setNewEs] = useState("");
  const [newEn, setNewEn] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEs, setEditEs] = useState("");
  const [editEn, setEditEn] = useState("");

  const sorted = [...categories].sort((a, b) => a.order - b.order);

  const moveCategory = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= sorted.length) return;
    const copy = [...sorted];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    reorderCategories(copy.map((c, idx) => ({ ...c, order: idx })));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEs.trim() || !newEn.trim()) return;
    const cat: Category = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      slug: (newEn.trim().toLowerCase().replace(/[^a-z0-9]/g, "") ||
        "decor") as CategorySlug,
      name: { es: newEs.trim(), en: newEn.trim() },
      visible: true,
      order: sorted.length,
    };
    addCategory(cat);
    setNewEs("");
    setNewEn("");
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditEs(cat.name.es);
    setEditEn(cat.name.en);
  };

  const saveEdit = (id: string) => {
    updateCategory(id, { name: { es: editEs.trim(), en: editEn.trim() } });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="flex flex-col gap-3 rounded-3xl border border-[#E7E2DA] bg-white p-5 sm:flex-row sm:items-end"
      >
        <Input
          label={locale === "es" ? "Nueva Categoría (ES)" : "New Category (ES)"}
          value={newEs}
          onChange={(e) => setNewEs(e.target.value)}
          placeholder="Ej. Estudio"
        />
        <Input
          label={locale === "es" ? "Nueva Categoría (EN)" : "New Category (EN)"}
          value={newEn}
          onChange={(e) => setNewEn(e.target.value)}
          placeholder="e.g. Studio"
        />
        <Button type="submit" variant="terracotta" size="md" className="shrink-0">
          <Plus className="h-4 w-4" />
          {t.admin.save}
        </Button>
      </form>

      <div className="rounded-3xl border border-[#E7E2DA] bg-white divide-y divide-[#E7E2DA]/70 shadow-sm">
        {sorted.map((cat, idx) => (
          <div
            key={cat.id}
            className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#78716C] w-5">
                #{idx + 1}
              </span>
              {editingId === cat.id ? (
                <div className="flex items-center gap-2">
                  <input
                    value={editEs}
                    onChange={(e) => setEditEs(e.target.value)}
                    className="h-9 rounded-lg border border-[#E7E2DA] px-2.5 text-sm"
                  />
                  <input
                    value={editEn}
                    onChange={(e) => setEditEn(e.target.value)}
                    className="h-9 rounded-lg border border-[#E7E2DA] px-2.5 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(cat.id)}
                    className="rounded-full bg-[#1C1917] p-1.5 text-white cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div>
                  <p className="font-serif text-base font-medium text-[#1C1917]">
                    {localize(cat.name)}
                  </p>
                  <p className="text-xs text-[#78716C]">
                    ES: {cat.name.es} · EN: {cat.name.en}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Badge variant={cat.visible ? "success" : "outline"}>
                {cat.visible
                  ? locale === "es"
                    ? "Visible"
                    : "Visible"
                  : locale === "es"
                    ? "Oculta"
                    : "Hidden"}
              </Badge>

              {editingId !== cat.id && (
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  className="rounded-full border border-[#E7E2DA] px-3 py-1 text-xs font-medium text-[#1C1917] hover:border-[#C67D53] cursor-pointer"
                >
                  {locale === "es" ? "Editar" : "Edit"}
                </button>
              )}

              <button
                type="button"
                onClick={() => updateCategory(cat.id, { visible: !cat.visible })}
                className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] cursor-pointer"
              >
                {cat.visible ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => moveCategory(idx, -1)}
                disabled={idx === 0}
                className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => moveCategory(idx, 1)}
                disabled={idx === sorted.length - 1}
                className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
