"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, PackageCheck, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useTranslation } from "@/i18n/useTranslation";
import { useOrdersStore } from "@/store/useOrdersStore";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

export default function TrackOrderPage() {
  const { locale, t } = useTranslation();
  const orders = useOrdersStore((s) => s.orders);

  const [folio, setFolio] = useState("");
  const [email, setEmail] = useState("");
  const [foundOrder, setFoundOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const f = folio.trim().toUpperCase();
    const em = email.trim().toLowerCase();
    const match =
      orders.find(
        (o) =>
          o.orderNumber.toUpperCase() === f &&
          o.customerEmail.toLowerCase() === em
      ) ?? null;
    setFoundOrder(match);
    setSearched(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-xl flex-1 px-4 pt-32 pb-20 sm:px-6">
        <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-10 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F3EFE9] text-[#C67D53]">
            <PackageCheck className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-medium text-[#1C1917]">
            {locale === "es" ? "Rastrear Pedido" : "Track Your Order"}
          </h1>
          <p className="mt-1.5 text-xs text-[#78716C]">
            {locale === "es"
              ? "Ingresa tu folio (ej. ORD-2026-4108) y tu correo electrónico (ej. cliente@atelierhome.com)."
              : "Enter your order number (e.g. ORD-2026-4108) and email (e.g. cliente@atelierhome.com)."}
          </p>

          <form onSubmit={handleSearch} className="mt-6 space-y-4">
            <Input
              label={t.checkout.orderNumber}
              required
              value={folio}
              onChange={(e) => setFolio(e.target.value)}
              placeholder="ORD-2026-4108"
            />
            <Input
              label={t.auth.email}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="cliente@atelierhome.com"
            />
            <Button type="submit" variant="primary" size="lg" className="w-full">
              <Search className="h-4 w-4" />
              {locale === "es" ? "Consultar Estado" : "Track Order"}
            </Button>
          </form>

          {searched && !foundOrder && (
            <p className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {locale === "es"
                ? "No encontramos un pedido con ese folio y correo."
                : "No order matched that order number and email."}
            </p>
          )}

          {foundOrder && (
            <div className="mt-6 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-[#C67D53]">
                  {foundOrder.orderNumber}
                </span>
                <Badge variant="terracotta">
                  {t.orderStatus[foundOrder.status]}
                </Badge>
              </div>
              <p className="text-xs text-[#78716C]">
                {foundOrder.customerName} · {formatPrice(foundOrder.total, locale)}
              </p>
              <Link href={`/order/${foundOrder.id}`} className="inline-block pt-1">
                <Button variant="outline" size="sm">
                  {locale === "es" ? "Ver Recibo Completo" : "View Full Receipt"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
