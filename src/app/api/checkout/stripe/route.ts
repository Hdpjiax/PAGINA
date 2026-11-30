import { NextResponse } from "next/server";
import { z } from "zod";
import { getStripeClient, toMinorUnits, type StripeCurrency } from "@/lib/stripe";
import { INITIAL_PRODUCTS } from "@/data/products";
import { getServerCouponDiscountRate } from "@/lib/coupons";

const stripeCheckoutSchema = z.object({
  orderId: z.string().min(1),
  orderNumber: z.string().optional(),
  customerEmail: z.string().email(),
  currency: z.enum(["usd", "mxn", "USD", "MXN"]).default("usd"),
  couponCode: z.string().nullable().optional(),
  locale: z.enum(["es", "en"]).default("es"),
  shippingUsd: z.number().nonnegative().default(0),
  items: z
    .array(
      z.object({
        productId: z.string().optional(),
        name: z.string().min(1),
        variantName: z.string().optional(),
        image: z.string().optional(),
        unitAmountUsd: z.number().nonnegative(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = stripeCheckoutSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid Stripe checkout payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      orderId,
      orderNumber,
      customerEmail,
      currency,
      couponCode,
      locale,
      shippingUsd,
      items,
    } = parsed.data;

    const secretKey = process.env.STRIPE_SECRET_KEY;
    const stripe = getStripeClient();
    if (!secretKey || !stripe) {
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const upperCurrency = currency.toUpperCase() as StripeCurrency;
    const stripeCurrency = upperCurrency.toLowerCase() as "usd" | "mxn";

    const origin =
      req.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "https://nomahome.us";

    let serverSubtotalUsd = 0;

    const lineItems = items.map((item) => {
      const catalogProduct = item.productId
        ? INITIAL_PRODUCTS.find((p) => p.id === item.productId)
        : undefined;
      const verifiedPriceUsd = catalogProduct
        ? catalogProduct.price
        : item.unitAmountUsd;

      serverSubtotalUsd += verifiedPriceUsd * item.quantity;

      const validImage =
        item.image && item.image.startsWith("https://")
          ? [item.image]
          : undefined;

      return {
        price_data: {
          currency: stripeCurrency,
          product_data: {
            name: item.variantName
              ? `${item.name} — ${item.variantName}`
              : item.name,
            ...(validImage ? { images: validImage } : {}),
          },
          unit_amount: toMinorUnits(verifiedPriceUsd, upperCurrency),
        },
        quantity: item.quantity,
      };
    });

    const discountRate = getServerCouponDiscountRate(couponCode ?? null);
    const serverDiscountUsd = Math.round(serverSubtotalUsd * discountRate);
    const afterDiscountUsd = Math.max(0, serverSubtotalUsd - serverDiscountUsd);
    const serverShippingUsd =
      afterDiscountUsd === 0 || afterDiscountUsd >= 1200
        ? 0
        : shippingUsd > 0
        ? 85
        : 0;

    if (serverShippingUsd > 0) {
      lineItems.push({
        price_data: {
          currency: stripeCurrency,
          product_data: {
            name: locale === "es" ? "Envío White-Glove" : "White-Glove Shipping",
          },
          unit_amount: toMinorUnits(serverShippingUsd, upperCurrency),
        },
        quantity: 1,
      });
    }

    let discounts: { coupon: string }[] | undefined;
    const discountMinor = toMinorUnits(serverDiscountUsd, upperCurrency);
    if (discountMinor > 0) {
      const coupon = await stripe.coupons.create({
        amount_off: discountMinor,
        currency: stripeCurrency,
        duration: "once",
        name: `NOMA HOME (${orderNumber || orderId})`,
      });
      discounts = [{ coupon: coupon.id }];
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: customerEmail,
      locale: locale === "es" ? "es" : "en",
      client_reference_id: orderId,
      line_items: lineItems,
      ...(discounts ? { discounts } : {}),
      metadata: {
        orderId,
        ...(orderNumber ? { orderNumber } : {}),
        currency: upperCurrency,
      },
      success_url: `${origin}/order/${orderId}?payment=approved&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout?payment=cancelled`,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Stripe did not return a Checkout URL." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      url: session.url,
      sessionId: session.id,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create Stripe session";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
