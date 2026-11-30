import Stripe from "stripe";

export type StripeCurrency = "USD" | "MXN";

export const USD_TO_MXN_RATE = 20;

export const isStripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);

let cachedStripe: Stripe | null = null;

export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!cachedStripe) {
    cachedStripe = new Stripe(key);
  }
  return cachedStripe;
}

export function toMinorUnits(amountUsd: number, currency: StripeCurrency): number {
  const converted = currency === "MXN" ? amountUsd * USD_TO_MXN_RATE : amountUsd;
  return Math.max(0, Math.round(converted * 100));
}
