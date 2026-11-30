"use client";

import React, { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/i18n/useTranslation";
import { useCatalogStore } from "@/store/useCatalogStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ProductTable } from "@/components/admin/products/ProductTable";
import { ProductEditorDrawer } from "@/components/admin/products/ProductEditorDrawer";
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
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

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

  const handleSave = (payload: Product, isEdit: boolean) => {
    if (isEdit) {
      updateProduct(payload.id, payload);
      toast.success(
        locale === "es" ? "Producto actualizado" : "Product updated"
      );
    } else {
      addProduct(payload);
      toast.success(
        locale === "es" ? "Producto publicado en tienda" : "Product published"
      );
    }
    setDrawerOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!productToDelete) return;
    deleteProduct(productToDelete.id);
    toast.success(
      locale === "es" ? "Producto eliminado" : "Product deleted"
    );
    setProductToDelete(null);
  };

  return (
    <div className="space-y-6">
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

        <Button
          variant="terracotta"
          size="md"
          onClick={() => {
            setEditingProduct(null);
            setDrawerOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          {t.admin.newProduct}
        </Button>
      </div>

      <ProductTable
        products={filtered}
        onToggleActive={(id) => {
          toggleProductActive(id);
          toast.success(
            locale === "es" ? "Visibilidad actualizada" : "Visibility updated"
          );
        }}
        onEdit={(p) => {
          setEditingProduct(p);
          setDrawerOpen(true);
        }}
        onRequestDelete={(p) => setProductToDelete(p)}
      />

      <ProductEditorDrawer
        key={editingProduct?.id ?? (drawerOpen ? "new" : "closed")}
        open={drawerOpen}
        editingProduct={editingProduct}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={Boolean(productToDelete)}
        title={
          locale === "es" ? "¿Eliminar pieza del catálogo?" : "Delete product?"
        }
        description={
          productToDelete
            ? locale === "es"
              ? `Se eliminará "${localize(productToDelete.name)}" de la tienda.`
              : `"${localize(productToDelete.name)}" will be removed from the store.`
            : ""
        }
        confirmLabel={t.admin.delete}
        cancelLabel={t.admin.cancel}
        onConfirm={handleConfirmDelete}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
}
