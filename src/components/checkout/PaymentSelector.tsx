"use client";

import React from "react";
import { motion } from "framer-motion";
import { CreditCard, Landmark, Banknote, Copy, Lock } from "lucide-react";
import { toast } from "sonner";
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
  paymentMethod,
  setPaymentMethod,
  stripeCurrency,
  setStripeCurrency,
}: PaymentSelectorProps) {
  const { locale, t } = useTranslation();

  const handleCopyClabe = () => {
    navigator.clipboard?.writeText("012180001928374655");
    toast.success(
      locale === "es"
        ? "CLABE copiada al portapapeles"
        : "CLABE copied to clipboard"
    );
  };

  return (
    <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm">
      <h2 className="font-serif text-xl font-medium text-[#1C1917]">
        2. {t.checkout.paymentTitle}
      </h2>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {(
          [
            { id: "CARD", label: t.checkout.card, icon: CreditCard },
            { id: "TRANSFER", label: t.checkout.transfer, icon: Landmark },
            { id: "COD", label: t.checkout.cod, icon: Banknote },
          ] as const
        ).map((method) => {
          const Icon = method.icon;
          const active = paymentMethod === method.id;
          return (
            <button
              key={method.id}
              type="button"
              onClick={() => setPaymentMethod(method.id)}
              className={cn(
                "flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                active
                  ? "border-[#1C1917] bg-[#1C1917] text-[#FAF8F5] shadow-md"
                  : "border-[#E7E2DA] bg-[#FAF8F5] text-[#1C1917] hover:border-[#C67D53]"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5",
                  active ? "text-[#C67D53]" : "text-[#78716C]"
                )}
              />
              <span className="text-xs font-semibold leading-snug">
                {method.label}
              </span>
            </button>
          );
        })}
      </div>

      {paymentMethod === "CARD" && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C67D53]">
                {locale === "es"
                  ? "Moneda de cobro en Stripe"
                  : "Stripe Checkout Currency"}
              </p>
              <p className="text-[11px] text-[#78716C] mt-0.5">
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
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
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

          <div className="flex items-start gap-3 rounded-xl border border-[#E7E2DA] bg-white p-4 text-xs text-[#78716C]">
            <Lock className="h-4 w-4 shrink-0 text-emerald-700 mt-0.5" />
            <p className="leading-relaxed">
              {locale === "es"
                ? "Al confirmar tu pedido serás redirigido de forma segura a Stripe Checkout para pagar con Visa, Mastercard o American Express en "
                : "Upon confirming, you will be securely redirected to Stripe Checkout to pay with Visa, Mastercard, or American Express in "}
              <strong className="text-[#1C1917]">{stripeCurrency}</strong>.
            </p>
          </div>
        </motion.div>
      )}

      {paymentMethod === "TRANSFER" && (
        <div className="mt-6 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 space-y-3 text-xs">
          <p className="font-semibold uppercase tracking-wider text-[#C67D53]">
            {locale === "es"
              ? "Datos para Transferencia SPEI"
              : "Wire Transfer Details"}
          </p>
          <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-[#E7E2DA]">
            <div>
              <p className="text-[#78716C]">CLABE Interbancaria</p>
              <p className="font-mono text-sm font-semibold text-[#1C1917]">
                0121 8000 1928 3746 55
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyClabe}
              className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer hover:bg-[#C67D53]"
            >
              <Copy className="h-3 w-3" />
              {locale === "es" ? "Copiar" : "Copy"}
            </button>
          </div>
        </div>
      )}

      {paymentMethod === "COD" && (
        <div className="mt-6 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 text-xs text-[#78716C]">
          {locale === "es"
            ? "Pagarás al momento de recibir tus muebles con nuestro equipo White-Glove (efectivo o terminal móvil)."
            : "Pay upon White-Glove delivery via cash or mobile card terminal."}
        </div>
      )}
    </div>
  );
}
