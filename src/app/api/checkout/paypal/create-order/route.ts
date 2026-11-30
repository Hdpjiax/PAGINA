import { NextResponse } from "next/server";
import { z } from "zod";
import { INITIAL_PRODUCTS } from "@/data/products";
import { getServerCouponDiscountRate } from "@/lib/coupons";
import {
  getPayPalAccessToken,
  getPayPalApiBase,
  toPayPalAmount,
  type PayPalCurrency,
} from "@/lib/paypal";

const schema = z.object({
  orderId: z.string().min(1),
  currency: z.enum(["usd", "mxn", "USD", "MXN"]).default("USD"),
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

    const { orderId, currency, couponCode, shippingUsd, items } = parsed.data;
    const upperCurrency = currency.toUpperCase() as PayPalCurrency;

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

    const value = toPayPalAmount(serverTotalUsd, upperCurrency);
    const accessToken = await getPayPalAccessToken();

    const ppRes = await fetch(`${getPayPalApiBase()}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: orderId,
            custom_id: orderId,
            description: "NOMA HOME Order",
            amount: {
              currency_code: upperCurrency,
              value,
            },
          },
        ],
      }),
    });

    const ppData = (await ppRes.json()) as {
      id?: string;
      message?: string;
      details?: Array<{ description?: string }>;
    };

    if (!ppRes.ok || !ppData.id) {
      const detail =
        ppData.details?.[0]?.description ||
        ppData.message ||
        "Could not create PayPal order";
      return NextResponse.json({ error: detail }, { status: 500 });
    }

    return NextResponse.json({ paypalOrderId: ppData.id });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create PayPal order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
