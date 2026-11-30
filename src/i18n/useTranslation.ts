"use client";

import { useLocaleStore } from "@/store/useLocaleStore";
import { dictionaries } from "@/i18n/dictionaries";
import type { LocalizedText } from "@/types";

export function useTranslation() {
  const locale = useLocaleStore((s) => s.locale);
  const currency = useLocaleStore((s) => s.currency);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const setCurrency = useLocaleStore((s) => s.setCurrency);
  const toggleLocale = useLocaleStore((s) => s.toggleLocale);

  const t = dictionaries[locale];

  const localize = (text: LocalizedText): string => text[locale];

  return {
    locale,
    currency,
    setLocale,
    setCurrency,
    toggleLocale,
    t,
    localize,
  };
}
