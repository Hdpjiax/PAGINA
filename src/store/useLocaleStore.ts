"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Locale } from "@/types";

export type CurrencyCode = "USD" | "MXN";

interface LocaleState {
  locale: Locale;
  currency: CurrencyCode;
  setLocale: (locale: Locale) => void;
  setCurrency: (currency: CurrencyCode) => void;
  toggleLocale: () => void;
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: "es",
      currency: "MXN",
      setLocale: (locale) =>
        set({ locale, currency: locale === "es" ? "MXN" : "USD" }),
      setCurrency: (currency) => set({ currency }),
      toggleLocale: () =>
        set((state) => {
          const nextLocale = state.locale === "es" ? "en" : "es";
          return {
            locale: nextLocale,
            currency: nextLocale === "es" ? "MXN" : "USD",
          };
        }),
    }),
    {
      name: "noma-locale",
    }
  )
);
