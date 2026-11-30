"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useTranslation } from "@/i18n/useTranslation";
import { Button } from "@/components/ui/Button";

export function Footer() {
  const { t, locale, setLocale } = useTranslation();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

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
            <Link
              href="/"
              className="font-serif text-2xl tracking-[0.16em] uppercase font-semibold"
            >
              {t.brand.name}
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
                  <Link href="/#collections" className="hover:text-[#C67D53] transition-colors">
                    {t.categories.living}
                  </Link>
                </li>
                <li>
                  <Link href="/#collections" className="hover:text-[#C67D53] transition-colors">
                    {t.categories.dining}
                  </Link>
                </li>
                <li>
                  <Link href="/#collections" className="hover:text-[#C67D53] transition-colors">
                    {t.categories.bedroom}
                  </Link>
                </li>
                <li>
                  <Link href="/#collections" className="hover:text-[#C67D53] transition-colors">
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
                  <span className="cursor-pointer hover:text-[#C67D53] transition-colors">
                    {t.footer.about}
                  </span>
                </li>
                <li>
                  <span className="cursor-pointer hover:text-[#C67D53] transition-colors">
                    {t.footer.showrooms}
                  </span>
                </li>
                <li>
                  <span className="cursor-pointer hover:text-[#C67D53] transition-colors">
                    {t.footer.sustainability}
                  </span>
                </li>
                <li>
                  <span className="cursor-pointer hover:text-[#C67D53] transition-colors">
                    {t.footer.care}
                  </span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E7E2DA]/55">
                {t.footer.support}
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-[#E7E2DA]/85">
                <li>
                  <span className="cursor-pointer hover:text-[#C67D53] transition-colors">
                    {t.footer.shippingPolicy}
                  </span>
                </li>
                <li>
                  <span className="cursor-pointer hover:text-[#C67D53] transition-colors">
                    {t.footer.returns}
                  </span>
                </li>
                <li>
                  <span className="cursor-pointer hover:text-[#C67D53] transition-colors">
                    {t.footer.faq}
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#E7E2DA]/60 sm:flex-row">
          <p>
            © 2026 {t.brand.name}. {t.footer.rights}
          </p>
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
    </footer>
  );
}
