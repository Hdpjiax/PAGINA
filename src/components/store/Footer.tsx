"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { Button } from "@/components/ui/Button";
import { BrandLogo } from "@/components/ui/BrandLogo";

type FooterTopicKey =
  | "about"
  | "showrooms"
  | "sustainability"
  | "care"
  | "shippingPolicy"
  | "returns"
  | "faq";

const TOPIC_CONTENT: Record<
  FooterTopicKey,
  { es: string; en: string }
> = {
  about: {
    es: "Atelier Home nace con la convicción de democratizar la arquitectura interior editorial: colaboramos con talleres europeos y artesanos locales para crear piezas duraderas.",
    en: "Atelier Home was founded to make editorial interior architecture accessible: we partner with European workshops and local artisans to craft heirloom-grade pieces.",
  },
  showrooms: {
    es: "Visita nuestras galerías en Ciudad de México (Polanco), Madrid (Salamanca) y Nueva York (SoHo) de martes a domingo.",
    en: "Visit our galleries in Mexico City (Polanco), Madrid (Salamanca), and New York (SoHo) Tuesday through Sunday.",
  },
  sustainability: {
    es: "El 100% de nuestras maderas cuentan con certificación FSC, y nuestros linos belgas y lanas vírgenes son teñidos sin químicos agresivos.",
    en: "100% of our timber is FSC-certified, and our Belgian linens and virgin wools are dyed without harsh chemicals.",
  },
  care: {
    es: "Limpia la madera con paño seco de microfibra y evita la exposición solar directa prolongada. El travertino sellado requiere únicamente jabón neutro.",
    en: "Dust solid timber with a dry microfiber cloth and avoid prolonged direct sunlight. Sealed travertine requires only pH-neutral soap.",
  },
  shippingPolicy: {
    es: "Envío White-Glove gratuito en órdenes mayores a $1,200 USD. Entrega estimada de 4 a 7 días hábiles con desembalaje y armado en tu habitación.",
    en: "Complimentary White-Glove delivery on orders over $1,200 USD. Estimated 4–7 business days with in-room placement and assembly.",
  },
  returns: {
    es: "Disfruta de 30 días de prueba en casa. Si la pieza no armoniza con tu espacio, coordinamos la recolección sin complicaciones.",
    en: "Enjoy a 30-day home trial. If a piece doesn't harmonize with your space, we coordinate effortless pickup.",
  },
  faq: {
    es: "¿Aceptan pedidos personalizados? Sí, contáctanos para medidas especiales o tapizados bajo pedido. Todas las piezas incluyen garantía estructural de 5 años.",
    en: "Do you accept custom orders? Yes, reach out for bespoke dimensions or upholstery. Every piece includes a 5-year structural warranty.",
  },
};

export function Footer() {
  const { t, locale, setLocale } = useTranslation();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [activeTopic, setActiveTopic] = useState<FooterTopicKey | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="mt-auto bg-[#1C1917] text-[#FAF8F5] border-t border-[#2E2926]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand + Newsletter */}
          <div className="lg:col-span-5">
            <Link href="/" aria-label={t.brand.name}>
              <BrandLogo tone="light" />
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#E7E2DA]/75">
              {t.brand.description}
            </p>

            <div className="mt-8">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C67D53]">
                {t.footer.newsletterTitle}
              </h3>
              <p className="mt-1.5 text-xs text-[#E7E2DA]/70 max-w-sm">
                {t.footer.newsletterSubtitle}
              </p>

              {subscribed ? (
                <p className="mt-4 text-sm font-medium text-[#C67D53]">
                  {t.footer.subscribed}
                </p>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="mt-4 flex max-w-md flex-col sm:flex-row gap-2.5"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.footer.newsletterPlaceholder}
                    className="h-11 flex-1 rounded-full border border-white/15 bg-white/5 px-4 text-sm text-[#FAF8F5] placeholder:text-[#E7E2DA]/45 focus:border-[#C67D53] focus:outline-none"
                  />
                  <Button type="submit" variant="terracotta" size="md">
                    {t.footer.subscribe}
                  </Button>
                </form>
              )}
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E7E2DA]/55">
                {t.footer.collections}
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E7E2DA]/85">
                <li>
                  <Link href="/collections/living" className="hover:text-[#C67D53] transition-colors">
                    {t.categories.living}
                  </Link>
                </li>
                <li>
                  <Link href="/collections/dining" className="hover:text-[#C67D53] transition-colors">
                    {t.categories.dining}
                  </Link>
                </li>
                <li>
                  <Link href="/collections/bedroom" className="hover:text-[#C67D53] transition-colors">
                    {t.categories.bedroom}
                  </Link>
                </li>
                <li>
                  <Link href="/collections/lighting" className="hover:text-[#C67D53] transition-colors">
                    {t.categories.lighting}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E7E2DA]/55">
                {t.footer.company}
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E7E2DA]/85">
                <li>
                  <Link href="/lookbook" className="hover:text-[#C67D53] transition-colors">
                    Lookbook
                  </Link>
                </li>
                <li>
                  <Link href="/reviews" className="hover:text-[#C67D53] transition-colors">
                    {locale === "es" ? "Reseñas" : "Reviews"}
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#C67D53] transition-colors">
                    {t.footer.about}
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#C67D53] transition-colors">
                    {t.footer.showrooms}
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#C67D53] transition-colors">
                    {t.footer.sustainability}
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTopic("care")}
                    className="cursor-pointer hover:text-[#C67D53] transition-colors text-left"
                  >
                    {t.footer.care}
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E7E2DA]/55">
                {t.footer.support}
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E7E2DA]/85">
                <li>
                  <Link href="/track" className="hover:text-[#C67D53] transition-colors">
                    {locale === "es" ? "Rastrear Pedido" : "Track Order"}
                  </Link>
                </li>
                <li>
                  <Link href="/shipping" className="hover:text-[#C67D53] transition-colors">
                    {t.footer.shippingPolicy}
                  </Link>
                </li>
                <li>
                  <Link href="/shipping" className="hover:text-[#C67D53] transition-colors">
                    {t.footer.returns}
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-[#C67D53] transition-colors">
                    {t.nav.account}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#E7E2DA]/60 sm:flex-row">
          <div className="flex flex-wrap items-center gap-4">
            <p>
              © 2026 {t.brand.name}. {t.footer.rights}
            </p>
            <Link href="/privacy" className="hover:text-[#C67D53] transition-colors">
              {t.footer.privacy}
            </Link>
            <Link href="/terms" className="hover:text-[#C67D53] transition-colors">
              {t.footer.terms}
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLocale("es")}
              className={`cursor-pointer transition-colors ${
                locale === "es" ? "text-[#C67D53] font-semibold" : "hover:text-white"
              }`}
            >
              Español
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={`cursor-pointer transition-colors ${
                locale === "en" ? "text-[#C67D53] font-semibold" : "hover:text-white"
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Topic Modal */}
      {activeTopic && (
        <div
          onClick={() => setActiveTopic(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/65 p-4 backdrop-blur-sm"
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-[#E7E2DA] bg-[#FAF8F5] p-6 sm:p-8 text-[#1C1917] shadow-2xl"
          >
            <button
              type="button"
              aria-label={t.nav.close}
              onClick={() => setActiveTopic(null)}
              className="absolute top-4 right-4 rounded-full p-2 text-[#78716C] hover:bg-[#E7E2DA] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C67D53]">
              {t.brand.name}
            </p>
            <h3 className="mt-2 font-serif text-2xl font-medium">
              {t.footer[activeTopic]}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#78716C]">
              {TOPIC_CONTENT[activeTopic][locale]}
            </p>
          </div>
        </div>
      )}
    </footer>
  );
}
