"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  PackageCheck,
  ArrowRight,
  Clock,
  Hammer,
  Truck,
  CheckCircle2,
  XCircle,
  MapPin,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useTranslation } from "@/i18n/useTranslation";
import { useOrdersStore } from "@/store/useOrdersStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useHydrated } from "@/hooks/useHydrated";
import { formatPrice, cn } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

const TRACKING_STEPS: {
  key: OrderStatus;
  icon: React.ComponentType<{ className?: string }>;
  labelEs: string;
  labelEn: string;
}[] = [
  { key: "PENDING", icon: Clock, labelEs: "Confirmado", labelEn: "Confirmed" },
  {
    key: "PROCESSING",
    icon: Hammer,
    labelEs: "En taller",
    labelEn: "Crafting",
  },
  { key: "SHIPPED", icon: Truck, labelEs: "En camino", labelEn: "Shipped" },
  {
    key: "DELIVERED",
    icon: CheckCircle2,
    labelEs: "Entregado",
    labelEn: "Delivered",
  },
];

function normalizeFolio(value: string) {
  return value.trim().replace(/[\u2013\u2014\s]+/g, "-").toUpperCase();
}

export default function TrackOrderPage() {
  const { locale, t, localize } = useTranslation();
  const mounted = useHydrated();
  const orders = useOrdersStore((s) => s.orders);
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);

  const currentUser = useMemo(
    () =>
      mounted && currentUserId
        ? accounts.find((a) => a.id === currentUserId) ?? null
        : null,
    [mounted, accounts, currentUserId]
  );

  const userOrders = useMemo(() => {
    if (!mounted || !currentUser) return [];
    return orders.filter(
      (o) =>
        o.userId === currentUser.id ||
        o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [mounted, orders, currentUser]);

  const [folio, setFolio] = useState("");
  const [email, setEmail] = useState("");
  const [foundOrder, setFoundOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [emailMismatch, setEmailMismatch] = useState(false);

  const effectiveEmail = email || currentUser?.email || "";

  const runLookup = (targetFolio: string, targetEmail: string) => {
    const f = normalizeFolio(targetFolio);
    const em = targetEmail.trim().toLowerCase();

    const folioMatches = orders.filter(
      (o) => normalizeFolio(o.orderNumber) === f
    );
    const exactMatch =
      folioMatches.find((o) => o.customerEmail.toLowerCase() === em) ?? null;

    setFoundOrder(exactMatch);
    setEmailMismatch(!exactMatch && folioMatches.length > 0);
    setSearched(true);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(folio, effectiveEmail);
  };

  const handleQuickSelect = (orderNumber: string, customerEmail: string) => {
    setFolio(orderNumber);
    setEmail(customerEmail);
    runLookup(orderNumber, customerEmail);
  };

  const activeStepIndex = foundOrder
    ? TRACKING_STEPS.findIndex((s) => s.key === foundOrder.status)
    : -1;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 pt-28 sm:pt-32 pb-20 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-10 shadow-sm"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3EFE9] text-[#C67D53]">
            <PackageCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-medium text-[#1C1917]">
            {t.pages.track.title}
          </h1>
          <p className="mt-1.5 text-xs text-[#78716C] leading-relaxed">
            {t.pages.track.subtitle}
          </p>

          {/* Quick-access user orders or demo order */}
          {mounted && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#78716C]">
                <Sparkles className="h-3 w-3 text-[#C67D53]" />
                {userOrders.length > 0
                  ? locale === "es"
                    ? "Tus pedidos:"
                    : "Your orders:"
                  : locale === "es"
                  ? "Ejemplo rápido:"
                  : "Quick example:"}
              </span>
              {userOrders.length > 0 ? (
                userOrders.slice(0, 4).map((ord) => (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() =>
                      handleQuickSelect(ord.orderNumber, ord.customerEmail)
                    }
                    className={cn(
                      "rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                      normalizeFolio(folio) === normalizeFolio(ord.orderNumber)
                        ? "border-[#1C1917] bg-[#1C1917] text-white"
                        : "border-[#E7E2DA] bg-[#FAF8F5] text-[#1C1917] hover:border-[#C67D53]"
                    )}
                  >
                    {ord.orderNumber}
                  </button>
                ))
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    handleQuickSelect(
                      "ORD-2026-4108",
                      "cliente@atelierhome.com"
                    )
                  }
                  className="rounded-full border border-[#E7E2DA] bg-[#FAF8F5] px-3 py-1 text-[11px] font-medium text-[#1C1917] hover:border-[#C67D53] transition-colors cursor-pointer"
                >
                  ORD-2026-4108
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSearch} className="mt-6 space-y-4">
            <Input
              label={t.checkout.orderNumber}
              required
              value={folio}
              onChange={(e) => {
                setFolio(e.target.value);
                if (searched) {
                  setSearched(false);
                  setEmailMismatch(false);
                }
              }}
              placeholder="ORD-2026-4108"
            />
            <Input
              label={t.auth.email}
              type="email"
              required
              value={effectiveEmail}
              onChange={(e) => {
                setEmail(e.target.value);
                if (searched) {
                  setSearched(false);
                  setEmailMismatch(false);
                }
              }}
              placeholder="cliente@atelierhome.com"
            />
            <Button type="submit" variant="primary" size="lg" className="w-full">
              <Search className="h-4 w-4" />
              {t.pages.track.submit}
            </Button>
          </form>

          <AnimatePresence mode="wait">
            {searched && !foundOrder && (
              <motion.p
                key="not-found"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700"
              >
                {emailMismatch
                  ? locale === "es"
                    ? "Encontramos ese folio, pero está registrado con otro correo electrónico. Verifica el correo con el que realizaste la compra."
                    : "We found that order number, but it is registered under a different email address."
                  : t.pages.track.notFound}
              </motion.p>
            )}

            {foundOrder && (
              <motion.div
                key={foundOrder.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-6 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-sm text-[#C67D53]">
                      {foundOrder.orderNumber}
                    </span>
                    <p className="text-xs text-[#78716C] mt-0.5">
                      {foundOrder.customerName} ·{" "}
                      {formatPrice(foundOrder.total, locale)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      foundOrder.status === "CANCELLED"
                        ? "danger"
                        : foundOrder.status === "DELIVERED"
                        ? "success"
                        : "terracotta"
                    }
                  >
                    {t.orderStatus[foundOrder.status]}
                  </Badge>
                </div>

                {/* Progress Timeline */}
                {foundOrder.status === "CANCELLED" ? (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                    <XCircle className="h-4 w-4 shrink-0" />
                    <span>
                      {locale === "es"
                        ? "Este pedido fue cancelado."
                        : "This order has been cancelled."}
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    {TRACKING_STEPS.map((step, idx) => {
                      const Icon = step.icon;
                      const reached = idx <= activeStepIndex;
                      const isCurrent = idx === activeStepIndex;
                      return (
                        <div
                          key={step.key}
                          className="flex flex-col items-center text-center gap-1.5"
                        >
                          <div
                            className={cn(
                              "flex h-9 w-9 items-center justify-center rounded-full border transition-colors",
                              reached
                                ? isCurrent
                                  ? "border-[#C67D53] bg-[#C67D53] text-white shadow-sm"
                                  : "border-[#1C1917] bg-[#1C1917] text-white"
                                : "border-[#E7E2DA] bg-white text-[#78716C]"
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <span
                            className={cn(
                              "text-[10px] font-medium leading-tight",
                              reached ? "text-[#1C1917]" : "text-[#78716C]"
                            )}
                          >
                            {locale === "es" ? step.labelEs : step.labelEn}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Shipping Destination & Items Summary */}
                <div className="border-t border-[#E7E2DA]/80 pt-4 space-y-2.5">
                  <div className="flex items-start gap-2 text-xs text-[#78716C]">
                    <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#C67D53]" />
                    <span>
                      {foundOrder.shippingAddress.street},{" "}
                      {foundOrder.shippingAddress.city},{" "}
                      {foundOrder.shippingAddress.state}{" "}
                      {foundOrder.shippingAddress.postalCode}
                    </span>
                  </div>
                  <div className="text-xs text-[#1C1917] space-y-1">
                    {foundOrder.items.map((item) => (
                      <div
                        key={`${item.productId}-${item.variantId}`}
                        className="flex items-center justify-between text-xs text-[#78716C]"
                      >
                        <span className="truncate pr-3">
                          {item.quantity}x {localize(item.productName)} (
                          {localize(item.variantName)})
                        </span>
                        <span className="shrink-0 font-medium text-[#1C1917]">
                          {formatPrice(item.price * item.quantity, locale)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <Link
                  href={`/order/${foundOrder.id}`}
                  className="inline-block pt-1"
                >
                  <Button variant="outline" size="sm">
                    {t.pages.track.viewReceipt}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
