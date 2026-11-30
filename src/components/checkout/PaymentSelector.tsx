"use client";

import React, { useEffect } from "react";
import {
  PayPalScriptProvider,
  PayPalCardFieldsProvider,
  PayPalNameField,
  PayPalNumberField,
  PayPalExpiryField,
  PayPalCVVField,
  PayPalButtons,
  usePayPalCardFields,
} from "@paypal/react-paypal-js";
import { motion } from "framer-motion";
import { AlertCircle, Lock, ShieldCheck } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { cn } from "@/lib/utils";
import type { PayPalCurrency } from "@/lib/paypal";

const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? "";

const PAYPAL_FIELD_STYLE = {
  input: {
    "font-size": "14px",
    "font-family": '"Plus Jakarta Sans", system-ui, sans-serif',
    color: "#1C1917",
    padding: "12px 14px",
    "background-color": "#FFFFFF",
  },
  ".invalid": {
    color: "#e11d48",
  },
};

export interface PayPalCaptureResult {
  paypalOrderId: string;
  cardBrand?: string;
  cardLast4?: string;
  cardExpMonth?: number;
  cardExpYear?: number;
}

export interface PaymentSelectorHandle {
  submitCardFields: () => Promise<{ error?: string }>;
}

interface CardFieldsBridgeProps {
  controlRef: React.MutableRefObject<PaymentSelectorHandle | null>;
}

function CardFieldsBridge({ controlRef }: CardFieldsBridgeProps) {
  const { cardFieldsForm } = usePayPalCardFields();

  useEffect(() => {
    controlRef.current = {
      submitCardFields: async () => {
        if (!cardFieldsForm) {
          return { error: "PayPal Card Fields not ready yet" };
        }
        try {
          await cardFieldsForm.submit();
          return {};
        } catch (err) {
          return {
            error:
              err instanceof Error
                ? err.message
                : "Card validation or payment failed",
          };
        }
      },
    };
  }, [cardFieldsForm, controlRef]);

  return null;
}

interface PaymentSelectorProps {
  currency: PayPalCurrency;
  setCurrency: (c: PayPalCurrency) => void;
  controlRef: React.MutableRefObject<PaymentSelectorHandle | null>;
  createPayPalOrder: () => Promise<string>;
  onPayPalApprove: (paypalOrderId: string) => Promise<void>;
  onPayPalError: (message: string) => void;
}

export function PaymentSelector({
  currency,
  setCurrency,
  controlRef,
  createPayPalOrder,
  onPayPalApprove,
  onPayPalError,
}: PaymentSelectorProps) {
  const { locale } = useTranslation();

  return (
    <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-[0_12px_40px_-16px_rgba(28,25,23,0.1)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-medium text-[#1C1917]">
          2. {locale === "es" ? "Método de Pago" : "Payment Method"}
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EFE9] px-3 py-1 text-[11px] font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          PayPal Card Fields · On-Page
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

        {/* ── PayPal Card Fields (No redirect) ── */}
        {!PAYPAL_CLIENT_ID ? (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {locale === "es"
                ? "Falta configurar NEXT_PUBLIC_PAYPAL_CLIENT_ID y PAYPAL_CLIENT_SECRET en .env.local y Vercel para activar PayPal Card Fields."
                : "Set NEXT_PUBLIC_PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in .env.local and Vercel to enable PayPal Card Fields."}
            </p>
          </div>
        ) : (
          <PayPalScriptProvider
            key={currency}
            options={{
              clientId: PAYPAL_CLIENT_ID,
              currency,
              components: "card-fields,buttons",
            }}
          >
            <PayPalCardFieldsProvider
              createOrder={createPayPalOrder}
              onApprove={async (data) => {
                await onPayPalApprove(data.orderID);
              }}
              onError={(err) => {
                const msg =
                  err instanceof Error
                    ? err.message
                    : locale === "es"
                    ? "No se pudo procesar la tarjeta con PayPal."
                    : "Could not process card with PayPal.";
                onPayPalError(msg);
              }}
              style={PAYPAL_FIELD_STYLE}
            >
              <CardFieldsBridge controlRef={controlRef} />

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                    {locale === "es"
                      ? "Nombre en la tarjeta"
                      : "Cardholder Name"}
                  </label>
                  <div className="overflow-hidden rounded-xl border border-[#E7E2DA] bg-white focus-within:border-[#B87A56]">
                    <PayPalNameField />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                    {locale === "es" ? "Número de tarjeta" : "Card Number"}
                  </label>
                  <div className="overflow-hidden rounded-xl border border-[#E7E2DA] bg-white focus-within:border-[#B87A56]">
                    <PayPalNumberField />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                      {locale === "es" ? "Caducidad (MM/AA)" : "Expiry (MM/YY)"}
                    </label>
                    <div className="overflow-hidden rounded-xl border border-[#E7E2DA] bg-white focus-within:border-[#B87A56]">
                      <PayPalExpiryField />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                      CVV / CVC
                    </label>
                    <div className="overflow-hidden rounded-xl border border-[#E7E2DA] bg-white focus-within:border-[#B87A56]">
                      <PayPalCVVField />
                    </div>
                  </div>
                </div>
              </div>
            </PayPalCardFieldsProvider>

            {/* Optional quick PayPal wallet button */}
            <div className="pt-2">
              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-[#E7E2DA]" />
                <span className="mx-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                  {locale === "es" ? "o paga rápido con" : "or express checkout"}
                </span>
                <div className="flex-grow border-t border-[#E7E2DA]" />
              </div>
              <PayPalButtons
                style={{ layout: "horizontal", height: 42, tagline: false }}
                createOrder={createPayPalOrder}
                onApprove={async (data) => {
                  await onPayPalApprove(data.orderID);
                }}
                onError={(err) => {
                  const msg =
                    err instanceof Error
                      ? err.message
                      : "PayPal checkout error";
                  onPayPalError(msg);
                }}
              />
            </div>
          </PayPalScriptProvider>
        )}

        {/* Footer badge */}
        <div className="flex items-start gap-2 text-[11px] text-[#78716C]">
          <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-700 mt-0.5" />
          <p>
            {locale === "es"
              ? "Pago directo en nomahome.us · Sin redirecciones · PCI DSS compliant"
              : "On-page checkout at nomahome.us · No redirects · PCI DSS compliant"}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
