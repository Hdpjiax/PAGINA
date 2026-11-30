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

export interface CardDetails {
  cardBrand?: string;
  cardLast4?: string;
  cardExpMonth?: number;
  cardExpYear?: number;
}

export async function getPaymentIntentCardDetails(
  paymentIntentId: string
): Promise<CardDetails> {
  const stripe = getStripeClient();
  if (!stripe || !paymentIntentId) return {};

  try {
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId, {
      expand: ["payment_method", "latest_charge"],
    });

    const pm =
      pi.payment_method && typeof pi.payment_method !== "string"
        ? pi.payment_method
        : null;
    if (pm?.card) {
      return {
        cardBrand: pm.card.brand ?? undefined,
        cardLast4: pm.card.last4 ?? undefined,
        cardExpMonth: pm.card.exp_month ?? undefined,
        cardExpYear: pm.card.exp_year ?? undefined,
      };
    }

    const charge =
      pi.latest_charge && typeof pi.latest_charge !== "string"
        ? pi.latest_charge
        : null;
    const chargeCard = charge?.payment_method_details?.card;
    if (chargeCard) {
      return {
        cardBrand: chargeCard.brand ?? undefined,
        cardLast4: chargeCard.last4 ?? undefined,
        cardExpMonth: chargeCard.exp_month ?? undefined,
        cardExpYear: chargeCard.exp_year ?? undefined,
      };
    }
  } catch {
    // Non-fatal: card metadata unavailable
  }

  return {};
}
