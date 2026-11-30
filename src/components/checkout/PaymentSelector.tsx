"use client";

import React, { useCallback, useEffect, useRef } from "react";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { motion } from "framer-motion";
import { AlertCircle, Lock, ShieldCheck } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { cn } from "@/lib/utils";
import type { StripeCurrency } from "@/lib/stripe";

// ─── Stripe singleton (browser only) ────────────────────────────────────────
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""
);

// ─── Editorial warm palette for Stripe Elements ──────────────────────────────
const STRIPE_APPEARANCE = {
  theme: "stripe" as const,
  variables: {
    colorPrimary: "#B87A56",
    colorBackground: "#FAF8F5",
    colorText: "#1C1917",
    colorDanger: "#e11d48",
    fontFamily: '"Libre Baskerville", Georgia, serif',
    borderRadius: "12px",
    spacingUnit: "4px",
  },
  rules: {
    ".Input": { border: "1px solid #E7E2DA", boxShadow: "none" },
    ".Input:focus": {
      border: "1px solid #B87A56",
      boxShadow: "0 0 0 3px rgba(184,122,86,0.15)",
    },
    ".Label": {
      color: "#78716C",
      fontSize: "11px",
      fontWeight: "600",
      letterSpacing: "0.12em",
      textTransform: "uppercase",
    },
    ".Tab": { border: "1px solid #E7E2DA" },
    ".Tab:hover": { border: "1px solid #B87A56" },
    ".Tab--selected": {
      border: "1px solid #1C1917",
      backgroundColor: "#1C1917",
      color: "#FAF8F5",
    },
  },
};

// ─── Inner form — MUST live inside <Elements> ────────────────────────────────
interface PaymentFormProps {
  onReady: (
    stripe: ReturnType<typeof useStripe>,
    elements: ReturnType<typeof useElements>
  ) => void;
}

function PaymentForm({ onReady }: PaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();

  useEffect(() => {
    if (stripe && elements) onReady(stripe, elements);
  }, [stripe, elements, onReady]);

  return <PaymentElement className="mt-4" options={{ layout: "tabs" }} />;
}

// ─── Public handle exposed to checkout page ───────────────────────────────────
export interface PaymentSelectorHandle {
  confirmPayment: (returnUrl: string) => Promise<{ error?: string }>;
}

interface PaymentSelectorProps {
  clientSecret: string | null;
  clientSecretLoading: boolean;
  /** Error message from the payment-intent API, if any */
  clientSecretError?: string | null;
  stripeCurrency: StripeCurrency;
  setStripeCurrency: (c: StripeCurrency) => void;
  controlRef: React.MutableRefObject<PaymentSelectorHandle | null>;
}

export function PaymentSelector({
  clientSecret,
  clientSecretLoading,
  clientSecretError,
  stripeCurrency,
  setStripeCurrency,
  controlRef,
}: PaymentSelectorProps) {
  const { locale } = useTranslation();
  const stripeRef = useRef<ReturnType<typeof useStripe>>(null);
  const elementsRef = useRef<ReturnType<typeof useElements>>(null);

  const handleReady = useCallback(
    (
      s: ReturnType<typeof useStripe>,
      e: ReturnType<typeof useElements>
    ) => {
      stripeRef.current = s;
      elementsRef.current = e;

      controlRef.current = {
        confirmPayment: async (returnUrl: string) => {
          if (!s || !e) return { error: "Stripe not initialised" };
          const result = await s.confirmPayment({
            elements: e,
            confirmParams: { return_url: returnUrl },
            redirect: "if_required",
          });
          if (result.error)
            return { error: result.error.message ?? "Payment failed" };
          return {};
        },
      };
    },
    [controlRef]
  );

  const handleSubmit = useCallback(async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!stripeRef.current || !elementsRef.current) return;

    const result = await stripeRef.current.confirmPayment({
      elements: elementsRef.current,
      confirmParams: {
        return_url: "https://nomahome.us/payment/return",
      },
      redirect: "if_required",
    });

    if (result.error) {
      alert(result.error.message);
    } else {
      // Form successful
      const cardElement = elementsRef.current.getElement("card");
      if (!cardElement) {
        alert("Card element not found");
        return;
      }

      const token = await stripeRef.current.createToken(cardElement);
      if (token.error) {
        alert(token.error.message);
      } else {
        // Send token to server
        fetch('/api/process-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ stripeToken: token.token.id, email: 'user@example.com' }),
        }).then((response) => response.json())
          .then((data) => {
            console.log(data);
            alert(data.message);
          })
          .catch((error) => {
            console.error('Error:', error);
            alert('Error processing payment');
          });
      }
    }
  }, []);

  return (
    <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-[0_12px_40px_-16px_rgba(28,25,23,0.1)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-medium text-[#1C1917]">
          2.{" "}
          {locale === "es" ? "Método de Pago" : "Payment Method"}
        </h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3EFE9] px-3 py-1 text-[11px] font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" />
          Stripe Secure · On-Page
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
              const active = stripeCurrency === cur;
              return (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setStripeCurrency(cur)}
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

        {/* ── Stripe PaymentElement area ── */}
        <div className="min-h-[180px]">
          {/* Loading state */}
          {clientSecretLoading && (
            <div className="flex flex-col items-center justify-center gap-3 py-10">
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-[#E7E2DA] border-t-[#C67D53]" />
              <p className="text-xs text-[#78716C]">
                {locale === "es"
                  ? "Cargando pasarela segura de Stripe..."
                  : "Loading Stripe secure gateway..."}
              </p>
            </div>
          )}

          {/* Error state — show exact error, never fall back to redirect text */}
          {!clientSecretLoading && (clientSecretError || (!clientSecret && !clientSecretLoading)) && clientSecretError && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <span className="font-semibold block mb-0.5">
                  {locale === "es"
                    ? "Error al preparar el pago:"
                    : "Payment initialisation error:"}
                </span>
                {clientSecretError}
              </p>
            </div>
          )}

          {/* No-key guard */}
          {!clientSecretLoading && !clientSecretError && !clientSecret && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <p>
                {locale === "es"
                  ? "No se pudo preparar el formulario de pago. Verifica tu conexión e intenta de nuevo."
                  : "Could not load the payment form. Check your connection and try again."}
              </p>
            </div>
          )}

          {/* ✅ Mounted PaymentElement */}
          {!clientSecretLoading && clientSecret && (
            <Elements
              stripe={stripePromise}
              options={{ clientSecret, appearance: STRIPE_APPEARANCE }}
            >
              <form onSubmit={handleSubmit}>
                <div id="card-element">
                  {/* A Stripe Element will be inserted here. */}
                </div>

                {/* Used to display form errors */}
                <div id="card-errors" role="alert"></div>

                <button type="submit">Submit Payment</button>
              </form>
            </Elements>
          )}
        </div>

        {/* Footer badge */}
        <div className="flex items-start gap-2 text-[11px] text-[#78716C]">
          <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-700 mt-0.5" />
          <p>
            {locale === "es"
              ? "Pago directo en nomahome.us · Cifrado SSL 256-bit · PCI DSS compliant"
              : "On-page checkout at nomahome.us · 256-bit SSL · PCI DSS compliant"}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
