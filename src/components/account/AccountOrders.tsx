"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Package, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/i18n/useTranslation";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn, formatPrice } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

const ORDER_STEPS: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
];

interface AccountOrdersProps {
  orders: Order[];
}

export function AccountOrders({ orders }: AccountOrdersProps) {
  const { locale, t, localize } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);
  const openCart = useUIStore((s) => s.openCart);

  const handleReorder = (order: Order) => {
    for (const item of order.items) {
      addItem(item.productId, item.variantId, item.quantity);
    }
    toast.success(
      locale === "es"
        ? "Piezas agregadas a tu bolsa"
        : "Pieces added to your bag"
    );
    openCart();
  };

  if (orders.length === 0) {
    return (
      <div className="rounded-3xl border border-[#E7E2DA] bg-white p-12 text-center">
        <Package className="mx-auto h-8 w-8 text-[#C67D53]" />
        <p className="mt-3 font-serif text-xl text-[#1C1917]">
          {locale === "es"
            ? "Aún no tienes pedidos registrados."
            : "You have no orders yet."}
        </p>
        <Link href="/" className="mt-5 inline-block">
          <Button variant="primary" size="md">
            {t.cart.exploreBtn}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {orders.map((order) => {
        const stepIdx = ORDER_STEPS.indexOf(order.status);
        const isCancelled = order.status === "CANCELLED";

        return (
          <div
            key={order.id}
            className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E2DA] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C67D53]">
                  {order.orderNumber}
                </p>
                <p className="mt-0.5 text-xs text-[#78716C]">
                  {new Date(order.createdAt).toLocaleDateString(
                    locale === "es" ? "es-MX" : "en-US",
                    { year: "numeric", month: "long", day: "numeric" }
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Badge
                  variant={
                    isCancelled
                      ? "danger"
                      : order.status === "DELIVERED"
                        ? "success"
                        : "terracotta"
                  }
                >
                  {t.orderStatus[order.status]}
                </Badge>
                <span className="text-base font-semibold text-[#1C1917]">
                  {formatPrice(order.total, locale)}
                </span>
              </div>
            </div>

            {!isCancelled && (
              <div className="my-6 grid grid-cols-4 gap-2">
                {ORDER_STEPS.map((step, idx) => {
                  const completed = stepIdx >= idx;
                  return (
                    <div key={step} className="flex flex-col gap-2">
                      <div
                        className={cn(
                          "h-1.5 w-full rounded-full transition-colors",
                          completed ? "bg-[#C67D53]" : "bg-[#E7E2DA]"
                        )}
                      />
                      <span
                        className={cn(
                          "text-[10px] sm:text-xs font-medium",
                          completed ? "text-[#1C1917]" : "text-[#78716C]"
                        )}
                      >
                        {t.orderStatus[step]}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-3 pt-2">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId}`}
                  className="flex items-center gap-3.5"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                    <Image
                      src={item.image}
                      alt={localize(item.productName)}
                      fill
                      unoptimized={item.image.startsWith("data:")}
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
                  <span className="text-sm font-medium text-[#1C1917]">
                    {formatPrice(item.price * item.quantity, locale)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end border-t border-[#E7E2DA]/70 pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleReorder(order)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t.account.reorder}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
