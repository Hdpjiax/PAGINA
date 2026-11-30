"use client";

import React from "react";
import { motion } from "framer-motion";
import { CreditCard, Lock, ShieldCheck, Smartphone, Sparkles } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { cn } from "@/lib/utils";
import type { PaymentMethod } from "@/types";
import type { StripeCurrency } from "@/lib/stripe";

interface PaymentSelectorProps {
  paymentMethod: PaymentMethod;
  setPaymentMethod: (m: PaymentMethod) => void;
  stripeCurrency: StripeCurrency;
  setStripeCurrency: (c: StripeCurrency) => void;
}

export function PaymentSelector({
  stripeCurrency,
  setStripeCurrency,
}: PaymentSelectorProps) {
  const { locale, t } = useTranslation();

  return (
    <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-medium text-[#1C1917]">
          2. {t.checkout.paymentTitle}
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          Stripe Secure Checkout
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-5 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C67D53]">
              {locale === "es"
                ? "Moneda de cobro"
                : "Checkout Currency"}
            </p>
            <p className="text-[11px] text-[#78716C] mt-0.5 tabular-nums">
              {locale === "es"
                ? "Tipo de cambio fijo: 1 USD = $20 MXN"
                : "Fixed exchange rate: 1 USD = $20 MXN"}
            </p>
          </div>
          <div className="inline-flex rounded-full border border-[#E7E2DA] bg-white p-1">
            {(["USD", "MXN"] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setStripeCurrency(cur)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer tabular-nums",
                  stripeCurrency === cur
                    ? "bg-[#1C1917] text-[#FAF8F5]"
                    : "text-[#78716C] hover:text-[#1C1917]"
                )}
              >
                {cur}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#E7E2DA] bg-white px-3.5 py-2.5 text-[#1C1917]">
            <CreditCard className="h-4 w-4 text-[#C67D53] shrink-0" />
            <span className="font-medium">
              {locale === "es" ? "Tarjetas Crédito/Débito" : "Credit / Debit Cards"}
            </span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-[#E7E2DA] bg-white px-3.5 py-2.5 text-[#1C1917]">
            <Smartphone className="h-4 w-4 text-[#C67D53] shrink-0" />
            <span className="font-medium">Apple Pay / Google Pay</span>
          </div>
          <div className="flex items-center gap-2.5 rounded-xl border border-[#E7E2DA] bg-white px-3.5 py-2.5 text-[#1C1917]">
            <Sparkles className="h-4 w-4 text-[#C67D53] shrink-0" />
            <span className="font-medium">
              {locale === "es" ? "Pagos a plazos (BNPL)" : "Klarna / Affirm"}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[#E7E2DA] bg-white p-4 text-xs text-[#78716C]">
          <Lock className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
          <p className="leading-relaxed">
            {locale === "es"
              ? "Pasarela cifrada SSL 256-bit. Al confirmar serás redirigido de forma segura a Stripe Checkout para completar tu pago en "
              : "256-bit SSL encrypted gateway. Upon confirming you will be securely redirected to Stripe Checkout to pay in "}
            <strong className="text-[#1C1917]">{stripeCurrency}</strong>.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
