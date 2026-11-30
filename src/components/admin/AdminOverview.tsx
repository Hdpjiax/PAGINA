"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/i18n/useTranslation";
import { useOrdersStore } from "@/store/useOrdersStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useAuthStore } from "@/store/useAuthStore";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { formatPrice } from "@/lib/utils";
import type { CategorySlug } from "@/types";

export function AdminOverview() {
  const { locale, t, localize } = useTranslation();
  const orders = useOrdersStore((s) => s.orders);
  const products = useCatalogStore((s) => s.products);
  const resetCatalog = useCatalogStore((s) => s.resetCatalog);
  const accounts = useAuthStore((s) => s.accounts);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== "CANCELLED");
    const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
    const activeOrders = orders.filter(
      (o) => o.status !== "DELIVERED" && o.status !== "CANCELLED"
    ).length;
    const avgTicket =
      validOrders.length > 0
        ? Math.round(totalRevenue / validOrders.length)
        : 0;
    const totalCustomers = accounts.filter((a) => a.role === "CUSTOMER").length;

    // Sales by category
    const catTotals: Record<string, number> = {};
    for (const order of validOrders) {
      for (const item of order.items) {
        const prod = products.find((p) => p.id === item.productId);
        const cat = prod?.category ?? "living";
        catTotals[cat] = (catTotals[cat] || 0) + item.price * item.quantity;
      }
    }
    const maxCat = Math.max(1, ...Object.values(catTotals));

    // Low stock alerts (variants with stock <= 4)
    const lowStock = products.flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= 4)
        .map((v) => ({
          productId: p.id,
          productName: p.name,
          variantName: v.name,
          stock: v.stock,
        }))
    );

    return {
      totalRevenue,
      activeOrders,
      avgTicket,
      totalCustomers,
      catTotals,
      maxCat,
      lowStock,
    };
  }, [orders, products, accounts]);

  const kpis = [
    {
      label: t.admin.totalRevenue,
      value: formatPrice(stats.totalRevenue, locale),
      icon: DollarSign,
      accent: "bg-[#C67D53]/15 text-[#A8643E]",
    },
    {
      label: t.admin.activeOrders,
      value: String(stats.activeOrders),
      icon: ShoppingBag,
      accent: "bg-[#1C1917]/10 text-[#1C1917]",
    },
    {
      label: t.admin.avgTicket,
      value: formatPrice(stats.avgTicket, locale),
      icon: TrendingUp,
      accent: "bg-emerald-900/10 text-emerald-800",
    },
    {
      label: t.admin.totalCustomers,
      value: String(stats.totalCustomers),
      icon: Users,
      accent: "bg-amber-900/10 text-amber-800",
    },
  ];

  const categoriesList: Exclude<CategorySlug, "all">[] = [
    "living",
    "dining",
    "bedroom",
    "office",
    "outdoor",
    "lighting",
    "decor",
  ];

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="rounded-3xl border border-[#E7E2DA] bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                  {kpi.label}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${kpi.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-4 font-serif text-3xl font-medium text-[#1C1917]">
                {kpi.value}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Charts & Alerts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sales by Category */}
        <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 lg:col-span-7">
          <h3 className="font-serif text-xl font-medium text-[#1C1917]">
            {t.admin.salesByCategory}
          </h3>
          <div className="mt-6 space-y-4">
            {categoriesList.map((cat) => {
              const amount = stats.catTotals[cat] || 0;
              const pct = Math.round((amount / stats.maxCat) * 100);
              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[#1C1917]">
                      {t.categories[cat]}
                    </span>
                    <span className="font-semibold text-[#78716C]">
                      {formatPrice(amount, locale)}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3EFE9]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(pct, amount > 0 ? 6 : 0)}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="h-full rounded-full bg-[#C67D53]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 lg:col-span-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <h3 className="font-serif text-xl font-medium text-[#1C1917]">
              {t.admin.lowStockAlerts}
            </h3>
          </div>

          <div className="mt-5 space-y-3 max-h-72 overflow-y-auto pr-1">
            {stats.lowStock.length === 0 ? (
              <p className="text-sm text-[#78716C]">
                {locale === "es"
                  ? "Todo el inventario está saludable."
                  : "All inventory levels are healthy."}
              </p>
            ) : (
              stats.lowStock.map((item, i) => (
                <div
                  key={`${item.productId}-${i}`}
                  className="flex items-center justify-between rounded-2xl border border-[#E7E2DA]/80 bg-[#FAF8F5] px-4 py-3"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-sm font-medium text-[#1C1917]">
                      {localize(item.productName)}
                    </p>
                    <p className="text-xs text-[#78716C]">
                      {localize(item.variantName)}
                    </p>
                  </div>
                  <Badge variant={item.stock === 0 ? "danger" : "warning"}>
                    {item.stock} {locale === "es" ? "uds" : "left"}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Restore Demo Catalog */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E7E2DA] bg-white p-6">
        <div>
          <h3 className="font-serif text-lg font-medium text-[#1C1917]">
            {locale === "es"
              ? "Restaurar Catálogo y Datos Demo"
              : "Restore Demo Catalog & Stock"}
          </h3>
          <p className="text-xs text-[#78716C]">
            {locale === "es"
              ? "Restablece las 24 piezas originales, categorías y niveles de inventario iniciales."
              : "Resets the 24 seed pieces, categories, and initial stock levels."}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setConfirmResetOpen(true)}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {locale === "es" ? "Restaurar Demo" : "Restore Demo"}
        </Button>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title={
          locale === "es"
            ? "¿Restaurar catálogo inicial?"
            : "Restore initial catalog?"
        }
        description={
          locale === "es"
            ? "Se restaurarán los 24 muebles semilla, categorías y stock original."
            : "This will restore all 24 seed furniture pieces, categories, and original stock."
        }
        confirmLabel={locale === "es" ? "Restaurar" : "Restore"}
        cancelLabel={t.admin.cancel}
        onConfirm={() => {
          resetCatalog();
          setConfirmResetOpen(false);
          toast.success(
            locale === "es"
              ? "Catálogo demo restaurado"
              : "Demo catalog restored"
          );
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
}
