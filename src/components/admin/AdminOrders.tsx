"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, CreditCard, Package, FileText } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { useOrdersStore } from "@/store/useOrdersStore";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

const ALL_STATUSES: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function AdminOrders() {
  const { locale, t, localize } = useTranslation();
  const orders = useOrdersStore((s) => s.orders);
  const updateOrderStatus = useOrdersStore((s) => s.updateOrderStatus);
  const mergeRemoteOrders = useOrdersStore((s) => s.mergeRemoteOrders);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data: { orders?: Order[] }) => {
        if (!cancelled && Array.isArray(data.orders) && data.orders.length > 0) {
          mergeRemoteOrders(data.orders);
        }
      })
      .catch(() => {
        // Keep local orders if offline
      });
    return () => {
      cancelled = true;
    };
  }, [mergeRemoteOrders]);

  const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (statusFilter === "ALL") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const selectedOrder: Order | null =
    orders.find((o) => o.id === selectedOrderId) ?? null;

  const badgeVariant = (status: OrderStatus) => {
    if (status === "CANCELLED") return "danger" as const;
    if (status === "DELIVERED") return "success" as const;
    if (status === "PENDING") return "warning" as const;
    return "terracotta" as const;
  };

  return (
    <div className="space-y-6">
      {/* Status Filters */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", ...ALL_STATUSES] as const).map((st) => {
          const active = statusFilter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                active
                  ? "bg-[#1C1917] text-[#FAF8F5]"
                  : "border border-[#E7E2DA] bg-white text-[#78716C] hover:text-[#1C1917]"
              }`}
            >
              {st === "ALL" ? t.categories.all : t.orderStatus[st]}
            </button>
          );
        })}
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto rounded-3xl border border-[#E7E2DA] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E7E2DA] bg-[#F3EFE9]/70 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
            <tr>
              <th className="px-5 py-4">{t.checkout.orderNumber}</th>
              <th className="px-5 py-4">{locale === "es" ? "Cliente" : "Customer"}</th>
              <th className="px-5 py-4">{locale === "es" ? "Fecha" : "Date"}</th>
              <th className="px-5 py-4">{t.cart.total}</th>
              <th className="px-5 py-4">{t.admin.status}</th>
              <th className="px-5 py-4 text-right">{locale === "es" ? "Detalle" : "Detail"}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7E2DA]/70">
            {filtered.map((order) => (
              <tr
                key={order.id}
                onClick={() => setSelectedOrderId(order.id)}
                className="cursor-pointer hover:bg-[#FAF8F5] transition-colors"
              >
                <td className="px-5 py-4 font-semibold text-[#C67D53]">
                  <p>{order.orderNumber}</p>
                  <p className="text-[11px] font-normal text-[#78716C] tabular-nums">
                    Stripe · {order.currency ?? "USD"}
                    {order.cardLast4
                      ? ` · ${(order.cardBrand ?? "Card").toUpperCase()} •••• ${order.cardLast4}${
                          order.cardExpMonth && order.cardExpYear
                            ? ` (${String(order.cardExpMonth).padStart(2, "0")}/${String(order.cardExpYear).slice(-2)})`
                            : ""
                        }`
                      : order.stripeSessionId
                      ? ` (${order.stripeSessionId.slice(0, 12)}…)`
                      : ""}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <p className="font-medium text-[#1C1917]">
                    {order.customerName}
                  </p>
                  <p className="text-xs text-[#78716C]">
                    {order.customerEmail}
                  </p>
                  {order.billingAddress && !order.billingAddress.sameAsShipping && (
                    <span className="mt-1 inline-block rounded-full bg-[#C67D53]/15 px-2 py-0.5 text-[10px] font-semibold text-[#A8643E]">
                      {locale === "es" ? "Facturación distinta" : "Diff. billing"}
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 text-xs text-[#78716C]">
                  {new Date(order.createdAt).toLocaleDateString(
                    locale === "es" ? "es-MX" : "en-US"
                  )}
                </td>
                <td className="px-5 py-4 font-semibold text-[#1C1917] tabular-nums">
                  {formatPrice(order.total, locale, order.currency ?? "USD")}{" "}
                  <span className="text-[10px] font-medium text-[#78716C]">
                    {order.currency ?? "USD"}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <Badge variant={badgeVariant(order.status)}>
                    {t.orderStatus[order.status]}
                  </Badge>
                </td>
                <td className="px-5 py-4 text-right text-xs font-semibold text-[#1C1917]">
                  {locale === "es" ? "Ver →" : "Inspect →"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Detail Drawer */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedOrderId(null)}
            className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/55 backdrop-blur-sm"
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 35 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-[#FAF8F5] p-6 sm:p-8 shadow-2xl border-l border-[#E7E2DA]"
            >
              <div className="flex items-center justify-between border-b border-[#E7E2DA] pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C67D53]">
                    {selectedOrder.orderNumber}
                  </p>
                  <h3 className="font-serif text-2xl font-medium text-[#1C1917]">
                    {selectedOrder.customerName}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Interactive Status Selector */}
              <div className="mt-6 rounded-2xl border border-[#E7E2DA] bg-white p-4">
                <label className="text-xs font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                  {locale === "es"
                    ? "Actualizar Estado del Pedido"
                    : "Update Order Status"}
                </label>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ALL_STATUSES.map((st) => {
                    const active = selectedOrder.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateOrderStatus(selectedOrder.id, st)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? "bg-[#C67D53] text-[#FAF8F5]"
                            : "border border-[#E7E2DA] bg-[#FAF8F5] text-[#1C1917] hover:border-[#C67D53]"
                        }`}
                      >
                        {t.orderStatus[st]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Shipping, Billing & Payment */}
              <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-[#E7E2DA] bg-white p-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-[#C67D53] shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold uppercase tracking-wider text-[#78716C]">
                      {t.checkout.shippingTitle}
                    </p>
                    <p className="mt-1 font-medium text-[#1C1917]">
                      {selectedOrder.shippingAddress.recipientName}
                    </p>
                    <p className="text-[#1C1917]">
                      {selectedOrder.shippingAddress.street}
                    </p>
                    <p className="text-[#78716C]">
                      {selectedOrder.shippingAddress.city},{" "}
                      {selectedOrder.shippingAddress.state}{" "}
                      {selectedOrder.shippingAddress.postalCode}
                    </p>
                    <p className="text-[#78716C]">
                      {selectedOrder.shippingAddress.country} ·{" "}
                      {selectedOrder.shippingAddress.phone}
                    </p>
                  </div>
                </div>

                {/* Billing Address & Tax ID */}
                <div className="flex items-start gap-2.5 border-t border-[#E7E2DA]/70 pt-3">
                  <FileText className="h-4 w-4 text-[#C67D53] shrink-0 mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold uppercase tracking-wider text-[#78716C]">
                        {locale === "es"
                          ? "Datos de Facturación"
                          : "Billing Details"}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          selectedOrder.billingAddress &&
                          !selectedOrder.billingAddress.sameAsShipping
                            ? "bg-[#C67D53]/15 text-[#A8643E]"
                            : "bg-[#F3EFE9] text-[#78716C]"
                        }`}
                      >
                        {selectedOrder.billingAddress &&
                        !selectedOrder.billingAddress.sameAsShipping
                          ? locale === "es"
                            ? "Distinta al envío"
                            : "Different from shipping"
                          : locale === "es"
                          ? "Misma que envío"
                          : "Same as shipping"}
                      </span>
                    </div>

                    {selectedOrder.billingAddress ? (
                      <>
                        <p className="mt-1 text-[#1C1917]">
                          {selectedOrder.billingAddress.street}
                        </p>
                        <p className="text-[#78716C]">
                          {selectedOrder.billingAddress.city},{" "}
                          {selectedOrder.billingAddress.state}{" "}
                          {selectedOrder.billingAddress.postalCode}
                        </p>
                        <p className="text-[#78716C]">
                          {selectedOrder.billingAddress.country}
                        </p>
                        {selectedOrder.billingAddress.taxId && (
                          <p className="mt-1 font-semibold text-[#1C1917]">
                            RFC / Tax ID:{" "}
                            <span className="font-mono text-[#C67D53]">
                              {selectedOrder.billingAddress.taxId}
                            </span>
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="mt-1 text-[#78716C]">
                        {locale === "es"
                          ? "Misma dirección que envío (sin RFC adicional)."
                          : "Same as shipping address."}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E2DA]/70 pt-3">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-[#C67D53]" />
                    <span className="font-semibold uppercase tracking-wider text-[#78716C]">
                      {t.checkout.paymentTitle}:
                    </span>
                    <span className="font-medium text-[#1C1917]">
                      {selectedOrder.paymentMethod} ({selectedOrder.currency ?? "USD"})
                    </span>
                    {selectedOrder.cardLast4 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FAF8F5]">
                        {(selectedOrder.cardBrand ?? "CARD").toUpperCase()} ••••{" "}
                        {selectedOrder.cardLast4}
                        {selectedOrder.cardExpMonth && selectedOrder.cardExpYear
                          ? ` · Exp ${String(selectedOrder.cardExpMonth).padStart(2, "0")}/${String(selectedOrder.cardExpYear).slice(-2)}`
                          : ""}
                      </span>
                    )}
                  </div>
                  {selectedOrder.stripePaymentIntentId && (
                    <span className="font-mono text-[10px] text-[#78716C]">
                      {selectedOrder.stripePaymentIntentId}
                    </span>
                  )}
                </div>
              </div>

              {/* Items */}
              <div className="mt-6 space-y-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                  <Package className="h-3.5 w-3.5 text-[#C67D53]" />
                  {locale === "es" ? "Muebles en el pedido" : "Order Items"}
                </p>
                {selectedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="flex items-center gap-3 rounded-2xl border border-[#E7E2DA] bg-white p-3"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                      <Image
                        src={item.image}
                        alt={localize(item.productName)}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#1C1917]">
                        {localize(item.productName)}
                      </p>
                      <p className="text-xs text-[#78716C]">
                        {localize(item.variantName)} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-[#1C1917] tabular-nums">
                      {formatPrice(
                        item.price * item.quantity,
                        locale,
                        selectedOrder.currency ?? "USD"
                      )}
                    </span>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="mt-auto border-t border-[#E7E2DA] pt-4 text-sm space-y-1.5 tabular-nums">
                <div className="flex justify-between text-[#78716C]">
                  <span>{t.cart.subtotal}</span>
                  <span>
                    {formatPrice(
                      selectedOrder.subtotal,
                      locale,
                      selectedOrder.currency ?? "USD"
                    )}
                  </span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-[#C67D53]">
                    <span>
                      {t.cart.discount}
                      {selectedOrder.couponCode ? ` (${selectedOrder.couponCode})` : ""}
                    </span>
                    <span>
                      -
                      {formatPrice(
                        selectedOrder.discount,
                        locale,
                        selectedOrder.currency ?? "USD"
                      )}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#78716C]">
                  <span>{t.cart.shipping}</span>
                  <span>
                    {selectedOrder.shipping === 0
                      ? t.cart.free
                      : formatPrice(
                          selectedOrder.shipping,
                          locale,
                          selectedOrder.currency ?? "USD"
                        )}
                  </span>
                </div>
                <div className="flex justify-between font-semibold text-base text-[#1C1917] pt-2 border-t border-[#E7E2DA]/60">
                  <span>{t.cart.total}</span>
                  <span>
                    {formatPrice(
                      selectedOrder.total,
                      locale,
                      selectedOrder.currency ?? "USD"
                    )}{" "}
                    <span className="text-xs font-normal text-[#78716C]">
                      {selectedOrder.currency ?? "USD"}
                    </span>
                  </span>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
