"use client";

import React from "react";
import { Check } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { cn } from "@/lib/utils";

interface CheckoutStepperProps {
  currentStep: 1 | 2 | 3;
}

export function CheckoutStepper({ currentStep }: CheckoutStepperProps) {
  const { locale, t } = useTranslation();

  const steps = [
    { id: 1, label: t.checkout.shippingTitle },
    { id: 2, label: t.checkout.paymentTitle },
    {
      id: 3,
      label: locale === "es" ? "Confirmación" : "Confirmation",
    },
  ];

  return (
    <div className="mb-8 flex items-center justify-between gap-2 rounded-2xl border border-[#E7E2DA] bg-white px-5 py-3.5 shadow-sm">
      {steps.map((step, idx) => {
        const done = currentStep > step.id;
        const active = currentStep === step.id;
        return (
          <React.Fragment key={step.id}>
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                  done
                    ? "bg-emerald-700 text-white"
                    : active
                      ? "bg-[#C67D53] text-[#FAF8F5]"
                      : "bg-[#F3EFE9] text-[#78716C]"
                )}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : step.id}
              </span>
              <span
                className={cn(
                  "hidden sm:inline text-xs font-semibold uppercase tracking-[0.12em]",
                  active || done ? "text-[#1C1917]" : "text-[#78716C]"
                )}
              >
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className="h-[1px] flex-1 bg-[#E7E2DA]" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
