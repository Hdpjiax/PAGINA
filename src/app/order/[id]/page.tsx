"use client";

import React, { Suspense, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Printer,
  MapPin,
  CreditCard,
} from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useHydrated } from "@/hooks/useHydrated";
import { useTranslation } from "@/i18n/useTranslation";
import { useOrdersStore } from "@/store/useOrdersStore";
import { cn, formatPrice } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const ORDER_STEPS: OrderStatus[] = [
  "PENDING",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
];

export default function OrderReceiptPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C67D53] border-t-transparent" />
        </div>
      }
    >
      <OrderReceiptContent />
    </Suspense>
  );
}

function OrderReceiptContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const id = params?.id;
  const paymentApproved = searchParams.get("payment") === "approved";
  const stripeSessionId = searchParams.get("session_id");

  const { locale, t, localize } = useTranslation();
  const mounted = useHydrated();
  const orders = useOrdersStore((s) => s.orders);

  const order = useMemo(
    () => orders.find((o) => o.id === id || o.orderNumber === id) ?? null,
    [orders, id]
  );
  const orderCurrency = order?.currency ?? "USD";
  const isStripeConfirmed = Boolean(
    order &&
      ((paymentApproved && stripeSessionId) ||
        order.stripeSessionId ||
        (order.status !== "PENDING" && order.status !== "CANCELLED"))
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-32 pb-20 sm:px-6">
        {!mounted ? null : !order ? (
          <div className="rounded-3xl border border-[#E7E2DA] bg-white p-10 text-center">
            <h1 className="font-serif text-2xl text-[#1C1917]">
              {t.pages.orderReceipt.notFound}
            </h1>
            <Link href="/track" className="mt-5 inline-block">
              <Button variant="primary" size="md">
                {t.pages.track.title}
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 no-print">
              <Link
                href="/account"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#78716C] hover:text-[#1C1917]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t.checkout.viewOrders}
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                {t.pages.orderReceipt.print}
              </Button>
            </div>

            <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-10 shadow-sm space-y-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E2DA] pb-6">
                <div>
                  <BrandLogo />
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#C67D53]">
                    {t.checkout.orderNumber}: {order.orderNumber}
                  </p>
                  <p className="mt-1 text-xs text-[#78716C]">
                    {new Date(order.createdAt).toLocaleDateString(
                      locale === "es" ? "es-MX" : "en-US",
                      { year: "numeric", month: "long", day: "numeric" }
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isStripeConfirmed && (
                    <Badge variant="success">
                      {locale === "es"
                        ? "Pago Confirmado · Stripe"
                        : "Payment Approved · Stripe"}
                    </Badge>
                  )}
                  <Badge variant="outline">{orderCurrency}</Badge>
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                  <Badge
                    variant={
                      order.status === "CANCELLED"
                        ? "danger"
                        : order.status === "DELIVERED"
                          ? "success"
                          : "terracotta"
                    }
                  >
                    {t.orderStatus[order.status]}
                  </Badge>
                </div>
              </div>

              {/* Timeline */}
              {order.status !== "CANCELLED" && (
                <div className="grid grid-cols-4 gap-2">
                  {ORDER_STEPS.map((step, idx) => {
                    const completed = ORDER_STEPS.indexOf(order.status) >= idx;
                    return (
                      <div key={step} className="flex flex-col gap-2">
                        <div
                          className={cn(
                            "h-1.5 w-full rounded-full",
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

              {/* Items */}
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="flex items-center gap-4 border-b border-[#E7E2DA]/60 pb-4"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                      <Image
                        src={item.image}
                        alt={localize(item.productName)}
                        fill
                        unoptimized={item.image.startsWith("data:")}
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-base font-medium text-[#1C1917]">
                        {localize(item.productName)}
                      </p>
                      <p className="text-xs text-[#78716C]">
                        {localize(item.variantName)} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-[#1C1917] tabular-nums">
                      {formatPrice(item.price * item.quantity, locale, orderCurrency)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Shipping + Totals */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-4 text-xs space-y-2">
                  <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-[#78716C]">
                    <MapPin className="h-3.5 w-3.5 text-[#C67D53]" />
                    {t.checkout.shippingTitle}
                  </p>
                  <p className="font-medium text-[#1C1917]">
                    {order.customerName}
                  </p>
                  <p className="text-[#78716C]">{order.shippingAddress.street}</p>
                  <p className="text-[#78716C]">
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.postalCode}
                  </p>
                  <p className="flex items-center gap-1.5 pt-2 text-[#78716C]">
                    <CreditCard className="h-3.5 w-3.5 text-[#C67D53]" />
                    {order.paymentMethod}
                  </p>
                </div>

                <div className="space-y-2 text-xs self-end tabular-nums">
                  <div className="flex justify-between text-[#78716C]">
                    <span>{t.cart.subtotal}</span>
                    <span className="font-medium text-[#1C1917]">
                      {formatPrice(order.subtotal, locale, orderCurrency)}
                    </span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-[#C67D53]">
                      <span>{t.cart.discount}</span>
                      <span>
                        -{formatPrice(order.discount, locale, orderCurrency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#78716C]">
                    <span>{t.cart.shipping}</span>
                    <span>
                      {order.shipping === 0
                        ? t.cart.free
                        : formatPrice(order.shipping, locale, orderCurrency)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#E7E2DA] pt-3 text-lg font-semibold text-[#1C1917]">
                    <span>{t.cart.total}</span>
                    <span>
                      {formatPrice(order.total, locale, orderCurrency)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
