"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { cn } from "@/lib/utils";
import type { CheckoutCurrency } from "@/lib/currency";

export interface CardValidationResult {
  valid: boolean;
  error?: string;
  cardBrand?: string;
  cardLast4?: string;
  cardExpMonth?: number;
  cardExpYear?: number;
}

export interface PaymentSelectorHandle {
  validateAndExtract: () => CardValidationResult;
}

interface PaymentSelectorProps {
  currency: CheckoutCurrency;
  setCurrency: (c: CheckoutCurrency) => void;
  controlRef: React.MutableRefObject<PaymentSelectorHandle | null>;
}

function detectCardBrand(digits: string): string | null {
  if (!digits) return null;
  if (/^4/.test(digits)) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "MASTERCARD";
  if (/^3[47]/.test(digits)) return "AMEX";
  if (/^(6011|65|64[4-9])/.test(digits)) return "DISCOVER";
  return "CARD";
}

function luhnCheck(digits: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i]);
    if (shouldDouble) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function formatCardNumber(raw: string, brand: string | null): string {
  const maxDigits = brand === "AMEX" ? 15 : 16;
  const digits = raw.replace(/\D/g, "").slice(0, maxDigits);
  if (brand === "AMEX") {
    const p1 = digits.slice(0, 4);
    const p2 = digits.slice(4, 10);
    const p3 = digits.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(" ");
  }
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function PaymentSelector({
  currency,
  setCurrency,
  controlRef,
}: PaymentSelectorProps) {
  const { locale } = useTranslation();

  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const [touched, setTouched] = useState({
    name: false,
    number: false,
    expiry: false,
    cvv: false,
  });

  const numberDigits = cardNumber.replace(/\D/g, "");
  const detectedBrand = detectCardBrand(numberDigits);
  const expectedCvvLength = detectedBrand === "AMEX" ? 4 : 3;
  const expectedNumberLength = detectedBrand === "AMEX" ? 15 : 16;

  // Field validators
  const nameValid = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{3,}$/.test(cardName.trim());

  const numberValid =
    numberDigits.length === expectedNumberLength && luhnCheck(numberDigits);

  const expiryParts = cardExpiry.split("/");
  const expMonth = Number(expiryParts[0]);
  const expYearShort = Number(expiryParts[1]);
  const expYearFull =
    expiryParts[1]?.length === 2 ? 2000 + expYearShort : NaN;

  const expiryValid = (() => {
    if (
      expiryParts.length !== 2 ||
      expiryParts[0].length !== 2 ||
      expiryParts[1].length !== 2
    ) {
      return false;
    }
    if (!Number.isInteger(expMonth) || expMonth < 1 || expMonth > 12) {
      return false;
    }
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    if (expYearFull < currentYear) return false;
    if (expYearFull === currentYear && expMonth < currentMonth) return false;
    return true;
  })();

  const cvvValid =
    new RegExp(`^\\d{${expectedCvvLength}}$`).test(cardCvv.trim());

  const getError = (field: "name" | "number" | "expiry" | "cvv"): string | null => {
    if (!touched[field]) return null;
    if (field === "name" && !nameValid) {
      return locale === "es"
        ? "Ingresa el nombre del titular (mín. 3 letras)."
        : "Enter cardholder name (min. 3 letters).";
    }
    if (field === "number" && !numberValid) {
      return locale === "es"
        ? `Número inválido (${expectedNumberLength} dígitos requeridos).`
        : `Invalid card number (${expectedNumberLength} digits required).`;
    }
    if (field === "expiry" && !expiryValid) {
      return locale === "es"
        ? "Fecha inválida o vencida (MM/AA)."
        : "Invalid or expired date (MM/YY).";
    }
    if (field === "cvv" && !cvvValid) {
      return locale === "es"
        ? `CVV inválido (${expectedCvvLength} dígitos).`
        : `Invalid CVV (${expectedCvvLength} digits).`;
    }
    return null;
  };

  const validateAndExtract = useCallback((): CardValidationResult => {
    setTouched({ name: true, number: true, expiry: true, cvv: true });

    if (!nameValid || !numberValid || !expiryValid || !cvvValid) {
      return {
        valid: false,
        error:
          locale === "es"
            ? "Revisa los datos de tu tarjeta marcados en rojo."
            : "Please review the highlighted card fields.",
      };
    }

    return {
      valid: true,
      cardBrand: detectedBrand ?? "CARD",
      cardLast4: numberDigits.slice(-4),
      cardExpMonth: expMonth,
      cardExpYear: expYearFull,
    };
  }, [
    nameValid,
    numberValid,
    expiryValid,
    cvvValid,
    locale,
    detectedBrand,
    numberDigits,
    expMonth,
    expYearFull,
  ]);

  useEffect(() => {
    controlRef.current = { validateAndExtract };
  }, [controlRef, validateAndExtract]);

  const inputClass = (valid: boolean, field: "name" | "number" | "expiry" | "cvv") => {
    const hasErr = Boolean(getError(field));
    if (hasErr) {
      return "border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/15";
    }
    if (valid) {
      return "border-emerald-600/50 bg-white focus:border-[#B87A56] focus:ring-2 focus:ring-[#B87A56]/15";
    }
    return "border-[#E7E2DA] bg-white focus:border-[#B87A56] focus:ring-2 focus:ring-[#B87A56]/15";
  };

  return (
    <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-[0_12px_40px_-16px_rgba(28,25,23,0.1)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-medium text-[#1C1917]">
          2. {locale === "es" ? "Método de Pago" : "Payment Method"}
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EFE9] px-3 py-1 text-[11px] font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          {locale === "es" ? "Pasarela Directa NOMA" : "NOMA Direct Checkout"}
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-5 rounded-2xl bg-[#FAF8F5] p-5 space-y-5"
      >
        {/* ── USD / MXN toggle ── */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C67D53]">
              {locale === "es" ? "Moneda de cobro" : "Checkout Currency"}
            </p>
            <p className="text-[11px] text-[#78716C] mt-0.5 tabular-nums">
              {locale === "es"
                ? "Tipo de cambio fijo: 1 USD = $20 MXN"
                : "Fixed exchange rate: 1 USD = $20 MXN"}
            </p>
          </div>
          <div className="inline-flex rounded-full bg-[#F3EFE9] p-1 shadow-inner">
            {(["USD", "MXN"] as const).map((cur) => {
              const active = currency === cur;
              return (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  className={cn(
                    "relative z-10 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer tabular-nums",
                    active
                      ? "text-[#FAF8F5]"
                      : "text-[#78716C] hover:text-[#1C1917]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="payment-currency-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#1C1917] shadow-sm"
                    />
                  )}
                  {cur}
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Native Card Form (100% custom, zero iframes) ── */}
        <div className="space-y-3.5">
          {/* Cardholder Name */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="card-holder-name"
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]"
              >
                {locale === "es" ? "Nombre en la tarjeta" : "Cardholder Name"}
              </label>
              {nameValid && (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              )}
            </div>
            <input
              id="card-holder-name"
              type="text"
              autoComplete="cc-name"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              onBlur={() => setTouched((p) => ({ ...p, name: true }))}
              placeholder={
                locale === "es" ? "Ej. Antonio García" : "e.g. Jane Doe"
              }
              className={cn(
                "w-full rounded-xl border px-3.5 py-3 text-sm font-medium text-[#1C1917] outline-none transition-all placeholder:text-[#78716C]/55",
                inputClass(nameValid, "name")
              )}
            />
            {getError("name") && (
              <p className="mt-1 text-[11px] text-rose-600">
                {getError("name")}
              </p>
            )}
          </div>

          {/* Card Number */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="card-number-input"
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]"
              >
                {locale === "es" ? "Número de tarjeta" : "Card Number"}
              </label>
              <div className="flex items-center gap-1.5">
                {detectedBrand ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#FAF8F5]">
                    <CreditCard className="h-3 w-3 text-[#C67D53]" />
                    {detectedBrand}
                  </span>
                ) : (
                  <span className="text-[10px] text-[#78716C]">
                    Visa · Mastercard · Amex
                  </span>
                )}
                {numberValid && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                )}
              </div>
            </div>
            <input
              id="card-number-input"
              type="text"
              inputMode="numeric"
              autoComplete="cc-number"
              value={cardNumber}
              onChange={(e) => {
                const rawDigits = e.target.value.replace(/\D/g, "");
                const brand = detectCardBrand(rawDigits);
                setCardNumber(formatCardNumber(rawDigits, brand));
              }}
              onBlur={() => setTouched((p) => ({ ...p, number: true }))}
              placeholder="0000 0000 0000 0000"
              className={cn(
                "w-full rounded-xl border px-3.5 py-3 font-mono text-sm font-medium tracking-wider text-[#1C1917] outline-none transition-all placeholder:text-[#78716C]/55",
                inputClass(numberValid, "number")
              )}
            />
            {getError("number") && (
              <p className="mt-1 text-[11px] text-rose-600">
                {getError("number")}
              </p>
            )}
          </div>

          {/* Expiry & CVV */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="card-expiry-input"
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]"
                >
                  {locale === "es" ? "Caducidad (MM/AA)" : "Expiry (MM/YY)"}
                </label>
                {expiryValid && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                )}
              </div>
              <input
                id="card-expiry-input"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                value={cardExpiry}
                onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                onBlur={() => setTouched((p) => ({ ...p, expiry: true }))}
                placeholder="MM/AA"
                className={cn(
                  "w-full rounded-xl border px-3.5 py-3 font-mono text-sm font-medium text-[#1C1917] outline-none transition-all placeholder:text-[#78716C]/55",
                  inputClass(expiryValid, "expiry")
                )}
              />
              {getError("expiry") && (
                <p className="mt-1 text-[11px] text-rose-600">
                  {getError("expiry")}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="card-cvv-input"
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]"
                >
                  CVV / CVC ({expectedCvvLength}{" "}
                  {locale === "es" ? "díg." : "dig."})
                </label>
                {cvvValid && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                )}
              </div>
              <input
                id="card-cvv-input"
                type="password"
                inputMode="numeric"
                autoComplete="cc-csc"
                maxLength={expectedCvvLength}
                value={cardCvv}
                onChange={(e) =>
                  setCardCvv(
                    e.target.value.replace(/\D/g, "").slice(0, expectedCvvLength)
                  )
                }
                onBlur={() => setTouched((p) => ({ ...p, cvv: true }))}
                placeholder={expectedCvvLength === 4 ? "1234" : "123"}
                className={cn(
                  "w-full rounded-xl border px-3.5 py-3 font-mono text-sm font-medium text-[#1C1917] outline-none transition-all placeholder:text-[#78716C]/55",
                  inputClass(cvvValid, "cvv")
                )}
              />
              {getError("cvv") && (
                <p className="mt-1 text-[11px] text-rose-600">
                  {getError("cvv")}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer badge */}
        <div className="flex items-start gap-2 text-[11px] text-[#78716C]">
          <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-700 mt-0.5" />
          <p>
            {locale === "es"
              ? "Formulario directo de NOMA HOME · Sin redirecciones · Solo se almacenan marca, últimos 4 dígitos y caducidad."
              : "NOMA HOME native checkout · No redirects · Only brand, last 4 digits and expiry are stored."}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
