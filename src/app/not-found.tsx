"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "@/i18n/useTranslation";

export default function NotFoundPage() {
  const { locale } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 pt-32 pb-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F3EFE9] text-[#C67D53]">
          <Compass className="h-8 w-8" />
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#C67D53]">
          404 · ATELIER HOME
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-medium text-[#1C1917]">
          {locale === "es" ? "Espacio no encontrado" : "Space Not Found"}
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#78716C]">
          {locale === "es"
            ? "La pieza o colección que buscas fue movida o ya no está disponible. Explora nuestro catálogo completo."
            : "The piece or collection you're looking for has moved or is no longer available. Explore our full catalog."}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/">
            <Button variant="primary" size="lg">
              <ArrowLeft className="h-4 w-4" />
              {locale === "es" ? "Volver al Inicio" : "Back to Home"}
            </Button>
          </Link>
          <Link href="/collections/all">
            <Button variant="outline" size="lg">
              {locale === "es" ? "Ver Colecciones" : "Browse Collections"}
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
