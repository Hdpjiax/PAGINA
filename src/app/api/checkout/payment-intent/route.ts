import { NextResponse } from "next/server";
import { z } from "zod";
import { getStripeClient, toMinorUnits, type StripeCurrency } from "@/lib/stripe";
import { INITIAL_PRODUCTS } from "@/data/products";
import { getServerCouponDiscountRate } from "@/lib/coupons";

const schema = z.object({
  orderId: z.string().min(1),
  customerEmail: z.string().email(),
  currency: z.enum(["usd", "mxn", "USD", "MXN"]).default("usd"),
  couponCode: z.string().nullable().optional(),
  shippingUsd: z.number().nonnegative().default(0),
  items: z
    .array(
      z.object({
        productId: z.string().optional(),
        unitAmountUsd: z.number().nonnegative(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { orderId, customerEmail, currency, couponCode, shippingUsd, items } =
      parsed.data;

    const stripe = getStripeClient();
    if (!process.env.STRIPE_SECRET_KEY || !stripe) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const upperCurrency = currency.toUpperCase() as StripeCurrency;
    const stripeCurrency = upperCurrency.toLowerCase() as "usd" | "mxn";

    // Server-side price verification against catalog
    let serverSubtotalUsd = 0;
    for (const item of items) {
      const catalogProduct = item.productId
        ? INITIAL_PRODUCTS.find((p) => p.id === item.productId)
        : undefined;
      const verifiedPriceUsd = catalogProduct
        ? catalogProduct.price
        : item.unitAmountUsd;
      serverSubtotalUsd += verifiedPriceUsd * item.quantity;
    }

    const discountRate = getServerCouponDiscountRate(couponCode ?? null);
    const serverDiscountUsd = Math.round(serverSubtotalUsd * discountRate);
    const afterDiscountUsd = Math.max(0, serverSubtotalUsd - serverDiscountUsd);
    const serverShippingUsd =
      afterDiscountUsd === 0 || afterDiscountUsd >= 1200
        ? 0
        : shippingUsd > 0
          ? 85
          : 0;
    const serverTotalUsd = afterDiscountUsd + serverShippingUsd;

    // toMinorUnits converts USD → MXN (×20) then → cents (×100)
    const amount = toMinorUnits(serverTotalUsd, upperCurrency);

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: stripeCurrency,
      automatic_payment_methods: { enabled: true },
      receipt_email: customerEmail,
      metadata: { orderId },
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create PaymentIntent";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
