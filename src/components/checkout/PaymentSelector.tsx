"use client";

import React, { useCallback, useEffect, useState } from "react";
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
import type {
  PayPalCardFieldsStateObject,
  PayPalCardFieldsStyleOptions,
} from "@paypal/paypal-js";
import { motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { cn } from "@/lib/utils";
import type { PayPalCurrency } from "@/lib/paypal";

const PAYPAL_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID ?? "";

// Only use PayPal-supported CSS properties to prevent console style_warnings
const PAYPAL_FIELD_STYLE: Record<string, PayPalCardFieldsStyleOptions> = {
  input: {
    color: "#1C1917",
    "font-size": "14px",
    "font-family": '"Plus Jakarta Sans", system-ui, sans-serif',
    "font-weight": "500",
    "letter-spacing": "0.02em",
    padding: "13px 14px",
    border: "none",
    outline: "none",
  },
  ".valid": {
    color: "#1C1917",
  },
  ".invalid": {
    color: "#e11d48",
  },
};

type FieldKey = "name" | "number" | "expiry" | "cvv";

interface FieldStatus {
  isFocused: boolean;
  isEmpty: boolean;
  isValid: boolean;
  isPotentiallyValid: boolean;
}

const INITIAL_FIELD: FieldStatus = {
  isFocused: false,
  isEmpty: true,
  isValid: false,
  isPotentiallyValid: true,
};

export interface PaymentSelectorHandle {
  submitCardFields: () => Promise<{ error?: string }>;
}

interface CardFieldsBridgeProps {
  controlRef: React.MutableRefObject<PaymentSelectorHandle | null>;
  locale: "es" | "en";
  onValidationFail: (state: PayPalCardFieldsStateObject) => void;
}

function CardFieldsBridge({
  controlRef,
  locale,
  onValidationFail,
}: CardFieldsBridgeProps) {
  const { cardFieldsForm } = usePayPalCardFields();

  useEffect(() => {
    controlRef.current = {
      submitCardFields: async () => {
        if (!cardFieldsForm) {
          return {
            error:
              locale === "es"
                ? "El formulario de tarjeta aún está cargando."
                : "Card form is still loading.",
          };
        }
        try {
          const state = await cardFieldsForm.getState();
          if (!state.isFormValid) {
            onValidationFail(state);
            return {
              error:
                locale === "es"
                  ? "Revisa los datos de tu tarjeta marcados en rojo."
                  : "Please review the highlighted card fields.",
            };
          }
          await cardFieldsForm.submit();
          return {};
        } catch (err) {
          return {
            error:
              err instanceof Error
                ? err.message
                : locale === "es"
                  ? "No se pudo validar o procesar la tarjeta."
                  : "Card validation or payment failed.",
          };
        }
      },
    };
  }, [cardFieldsForm, controlRef, locale, onValidationFail]);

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

  const [fieldsState, setFieldsState] = useState<Record<FieldKey, FieldStatus>>({
    name: INITIAL_FIELD,
    number: INITIAL_FIELD,
    expiry: INITIAL_FIELD,
    cvv: INITIAL_FIELD,
  });
  const [touched, setTouched] = useState<Record<FieldKey, boolean>>({
    name: false,
    number: false,
    expiry: false,
    cvv: false,
  });
  const [detectedBrand, setDetectedBrand] = useState<string | null>(null);
  const [expectedCvvSize, setExpectedCvvSize] = useState<number>(3);

  const syncFromPayPalState = useCallback(
    (data: PayPalCardFieldsStateObject) => {
      setFieldsState({
        name: data.fields.cardNameField,
        number: data.fields.cardNumberField,
        expiry: data.fields.cardExpiryField,
        cvv: data.fields.cardCvvField,
      });

      const card = data.cards?.[0];
      if (card) {
        setDetectedBrand(card.niceType);
        setExpectedCvvSize(card.code?.size ?? 3);
      } else if (data.fields.cardNumberField.isEmpty) {
        setDetectedBrand(null);
        setExpectedCvvSize(3);
      }
    },
    []
  );

  const handleValidationFail = useCallback(
    (state: PayPalCardFieldsStateObject) => {
      syncFromPayPalState(state);
      setTouched({ name: true, number: true, expiry: true, cvv: true });
    },
    [syncFromPayPalState]
  );

  const getFieldError = (key: FieldKey): string | null => {
    const st = fieldsState[key];
    const isTouched = touched[key];

    if (!isTouched && st.isEmpty) return null;
    if (!isTouched && st.isFocused && st.isPotentiallyValid) return null;
    if (st.isValid && !st.isEmpty) return null;

    if (isTouched && st.isEmpty) {
      return locale === "es" ? "Campo obligatorio." : "Required field.";
    }

    if (!st.isPotentiallyValid || (isTouched && !st.isValid)) {
      if (key === "name") {
        return locale === "es"
          ? "Ingresa el nombre tal como aparece en la tarjeta."
          : "Enter the cardholder name as shown on card.";
      }
      if (key === "number") {
        return locale === "es"
          ? "Número de tarjeta incompleto o inválido."
          : "Incomplete or invalid card number.";
      }
      if (key === "expiry") {
        return locale === "es"
          ? "Fecha inválida o expirada (MM/AA)."
          : "Invalid or expired date (MM/YY).";
      }
      if (key === "cvv") {
        return locale === "es"
          ? `CVV inválido (${expectedCvvSize} dígitos).`
          : `Invalid CVV (${expectedCvvSize} digits).`;
      }
    }

    return null;
  };

  const containerClass = (key: FieldKey) => {
    const st = fieldsState[key];
    const err = getFieldError(key);
    if (err) {
      return "border-rose-400 bg-rose-50/30 ring-2 ring-rose-500/15";
    }
    if (st.isFocused) {
      return "border-[#B87A56] bg-white ring-2 ring-[#B87A56]/15";
    }
    if (st.isValid && !st.isEmpty) {
      return "border-emerald-600/50 bg-white";
    }
    return "border-[#E7E2DA] bg-white";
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
          {locale === "es" ? "Pago Directo Seguro" : "Secure On-Page Checkout"}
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
                ? "Falta configurar NEXT_PUBLIC_PAYPAL_CLIENT_ID y PAYPAL_CLIENT_SECRET en .env.local y Vercel."
                : "Set NEXT_PUBLIC_PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET in .env.local and Vercel."}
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
                      ? "No se pudo procesar la tarjeta. Verifica los datos."
                      : "Could not process card. Please check your details.";
                onPayPalError(msg);
              }}
              style={PAYPAL_FIELD_STYLE}
              inputEvents={{
                onChange: syncFromPayPalState,
                onFocus: syncFromPayPalState,
                onBlur: (data) => {
                  syncFromPayPalState(data);
                  if (data.emittedBy) {
                    const key = data.emittedBy;
                    setTouched((prev) => ({ ...prev, [key]: true }));
                  }
                },
              }}
            >
              <CardFieldsBridge
                controlRef={controlRef}
                locale={locale}
                onValidationFail={handleValidationFail}
              />

              <div className="space-y-3.5">
                {/* Cardholder Name */}
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                      {locale === "es"
                        ? "Nombre en la tarjeta"
                        : "Cardholder Name"}
                    </label>
                    {fieldsState.name.isValid && !fieldsState.name.isEmpty && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                  </div>
                  <div
                    className={cn(
                      "overflow-hidden rounded-xl border transition-all",
                      containerClass("name")
                    )}
                  >
                    <PayPalNameField
                      placeholder={
                        locale === "es" ? "Ej. Antonio García" : "e.g. Jane Doe"
                      }
                    />
                  </div>
                  {getFieldError("name") && (
                    <p className="mt-1 text-[11px] text-rose-600">
                      {getFieldError("name")}
                    </p>
                  )}
                </div>

                {/* Card Number */}
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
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
                      {fieldsState.number.isValid &&
                        !fieldsState.number.isEmpty && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                    </div>
                  </div>
                  <div
                    className={cn(
                      "overflow-hidden rounded-xl border transition-all",
                      containerClass("number")
                    )}
                  >
                    <PayPalNumberField placeholder="0000 0000 0000 0000" />
                  </div>
                  {getFieldError("number") && (
                    <p className="mt-1 text-[11px] text-rose-600">
                      {getFieldError("number")}
                    </p>
                  )}
                </div>

                {/* Expiry & CVV */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                        {locale === "es"
                          ? "Caducidad (MM/AA)"
                          : "Expiry (MM/YY)"}
                      </label>
                      {fieldsState.expiry.isValid &&
                        !fieldsState.expiry.isEmpty && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        )}
                    </div>
                    <div
                      className={cn(
                        "overflow-hidden rounded-xl border transition-all",
                        containerClass("expiry")
                      )}
                    >
                      <PayPalExpiryField placeholder="MM/AA" />
                    </div>
                    {getFieldError("expiry") && (
                      <p className="mt-1 text-[11px] text-rose-600">
                        {getFieldError("expiry")}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#78716C]">
                        CVV / CVC ({expectedCvvSize}{" "}
                        {locale === "es" ? "díg." : "dig."})
                      </label>
                      {fieldsState.cvv.isValid && !fieldsState.cvv.isEmpty && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      )}
                    </div>
                    <div
                      className={cn(
                        "overflow-hidden rounded-xl border transition-all",
                        containerClass("cvv")
                      )}
                    >
                      <PayPalCVVField
                        placeholder={expectedCvvSize === 4 ? "1234" : "123"}
                      />
                    </div>
                    {getFieldError("cvv") && (
                      <p className="mt-1 text-[11px] text-rose-600">
                        {getFieldError("cvv")}
                      </p>
                    )}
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
              ? "Pago directo en nomahome.us · Sin redirecciones · Validación PCI DSS"
              : "On-page checkout at nomahome.us · No redirects · PCI DSS validated"}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
