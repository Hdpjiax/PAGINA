export type CheckoutCurrency = "USD" | "MXN";

export const USD_TO_MXN_RATE = 20;

export function convertCurrencyAmount(
  amountUsd: number,
  currency: CheckoutCurrency
): number {
  const converted = currency === "MXN" ? amountUsd * USD_TO_MXN_RATE : amountUsd;
  return Math.max(0, Math.round(converted * 100) / 100);
}
