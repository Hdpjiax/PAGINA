"use client";

import React from "react";
import Link from "next/link";
import { Truck, RotateCcw, ShieldCheck, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";

export default function ShippingPage() {
  const { locale } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-32 pb-20 sm:px-6 space-y-10">
        <div className="border-b border-[#E7E2DA] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
            ATELIER CLIENT CARE
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#1C1917]">
            {locale === "es"
              ? "Envíos White-Glove, Devoluciones y Garantía"
              : "White-Glove Delivery, Returns & Warranty"}
          </h1>
        </div>

        <div className="space-y-6">
          {[
            {
              icon: Truck,
              title:
                locale === "es"
                  ? "Entrega White-Glove en 4–7 días hábiles"
                  : "White-Glove Delivery in 4–7 Business Days",
              body:
                locale === "es"
                  ? "Todas las órdenes superiores a $1,200 USD incluyen envío gratuito con desembalaje, armado en la habitación que elijas y retiro del empaque."
                  : "All orders over $1,200 USD include complimentary White-Glove delivery with in-room placement, assembly, and packaging removal.",
            },
            {
              icon: RotateCcw,
              title:
                locale === "es"
                  ? "30 Días de Prueba en Casa"
                  : "30-Day Home Trial",
              body:
                locale === "es"
                  ? "Si la proporción o el acabado no armoniza con tu espacio, coordinamos la recolección dentro de los primeros 30 días."
                  : "If the proportion or finish doesn't harmonize with your room, we arrange effortless pickup within 30 days.",
            },
            {
              icon: ShieldCheck,
              title:
                locale === "es"
                  ? "Garantía Estructural de 5 Años"
                  : "5-Year Structural Warranty",
              body:
                locale === "es"
                  ? "Respaldamos los ensambles de madera maciza, herrajes de latón y estructuras internas ante cualquier defecto de fabricación."
                  : "We stand behind our solid wood joinery, brass hardware, and internal frames against any manufacturing defect.",
            },
          ].map((sec) => {
            const Icon = sec.icon;
            return (
              <div
                key={sec.title}
                className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 flex gap-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3EFE9] text-[#C67D53]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                    {sec.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#78716C]">
                    {sec.body}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/track">
            <Button variant="primary" size="md">
              {locale === "es" ? "Rastrear Pedido" : "Track Order"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/collections/all">
            <Button variant="outline" size="md">
              {locale === "es" ? "Explorar Catálogo" : "Browse Catalog"}
            </Button>
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
