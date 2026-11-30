"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CreditCard, Landmark, Banknote, Copy } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/Input";
import { useTranslation } from "@/i18n/useTranslation";
import { cn } from "@/lib/utils";
import type { PaymentMethod } from "@/types";

interface PaymentSelectorProps {
  paymentMethod: PaymentMethod;
  setPaymentMethod: (m: PaymentMethod) => void;
  cardHolder: string;
  setCardHolder: (v: string) => void;
  cardNumber: string;
  setCardNumber: (v: string) => void;
  cardExpiry: string;
  setCardExpiry: (v: string) => void;
  cardCvv: string;
  setCardCvv: (v: string) => void;
  fieldErrors: Record<string, string>;
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

function detectCardBrand(num: string): string {
  const d = num.replace(/\D/g, "");
  if (d.startsWith("4")) return "VISA";
  if (d.startsWith("5")) return "MASTERCARD";
  if (d.startsWith("3")) return "AMEX";
  return "ATELIER CARD";
}

export function PaymentSelector({
  paymentMethod,
  setPaymentMethod,
  cardHolder,
  setCardHolder,
  cardNumber,
  setCardNumber,
  cardExpiry,
  setCardExpiry,
  cardCvv,
  setCardCvv,
  fieldErrors,
}: PaymentSelectorProps) {
  const { locale, t } = useTranslation();
  const [isCvvFocused, setIsCvvFocused] = useState(false);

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
        <div className="mt-6 space-y-6">
          <div className="mx-auto max-w-sm perspective-[1000px]">
            <motion.div
              animate={{ rotateY: isCvvFocused ? 180 : 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-48 w-full rounded-2xl bg-gradient-to-br from-[#1C1917] via-[#2C2623] to-[#C67D53]/80 p-6 text-[#FAF8F5] shadow-xl"
              style={{ transformStyle: "preserve-3d" }}
            >
              {!isCvvFocused ? (
                <div className="flex h-full flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="h-8 w-11 rounded-md bg-gradient-to-br from-amber-200 to-amber-500/80 opacity-90" />
                    <span className="font-mono text-xs font-semibold tracking-widest text-[#E7E2DA]">
                      {detectCardBrand(cardNumber)}
                    </span>
                  </div>
                  <p className="font-mono text-lg sm:text-xl tracking-[0.18em]">
                    {cardNumber || "•••• •••• •••• ••••"}
                  </p>
                  <div className="flex items-end justify-between text-xs">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-[#E7E2DA]/60">
                        {locale === "es" ? "Titular" : "Cardholder"}
                      </p>
                      <p className="mt-0.5 font-medium uppercase tracking-wider truncate max-w-[180px]">
                        {cardHolder || "ATELIER CLIENT"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] uppercase tracking-widest text-[#E7E2DA]/60">
                        {locale === "es" ? "Expira" : "Expires"}
                      </p>
                      <p className="mt-0.5 font-mono">
                        {cardExpiry || "MM/AA"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="flex h-full flex-col justify-between"
                  style={{ transform: "rotateY(180deg)" }}
                >
                  <div className="-mx-6 mt-2 h-10 bg-black/75" />
                  <div className="flex items-center justify-end gap-3 rounded-lg bg-white/90 px-4 py-2 text-[#1C1917]">
                    <span className="text-[10px] uppercase tracking-wider text-[#78716C]">
                      CVV
                    </span>
                    <span className="font-mono text-sm font-bold tracking-widest">
                      {cardCvv || "•••"}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#E7E2DA]/60 text-center">
                    ATELIER HOME PRIVATE PAY
                  </p>
                </div>
              )}
            </motion.div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label={
                  locale === "es" ? "Nombre en la tarjeta" : "Cardholder Name"
                }
                value={cardHolder}
                error={fieldErrors.cardHolder}
                onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                placeholder="MATEO RIVERA"
              />
            </div>
            <div className="sm:col-span-2">
              <Input
                label={locale === "es" ? "Número de tarjeta" : "Card Number"}
                value={cardNumber}
                error={fieldErrors.cardNumber}
                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                placeholder="4242 4242 4242 4242"
                leftIcon={<CreditCard className="h-4 w-4" />}
              />
            </div>
            <Input
              label={locale === "es" ? "Vencimiento (MM/AA)" : "Expiry (MM/YY)"}
              value={cardExpiry}
              error={fieldErrors.cardExpiry}
              onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
              placeholder="08/29"
            />
            <Input
              label="CVV"
              type="password"
              maxLength={4}
              value={cardCvv}
              error={fieldErrors.cardCvv}
              onFocus={() => setIsCvvFocused(true)}
              onBlur={() => setIsCvvFocused(false)}
              onChange={(e) =>
                setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              placeholder="123"
            />
          </div>
        </div>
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
