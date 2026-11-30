import { NextResponse } from "next/server";
import { z } from "zod";
import { getStripeClient, toMinorUnits } from "@/lib/stripe";

const checkoutBodySchema = z.object({
  orderId: z.string().min(1),
  orderNumber: z.string().min(1),
  customerEmail: z.string().email(),
  currency: z.enum(["USD", "MXN"]).default("USD"),
  locale: z.enum(["es", "en"]).default("es"),
  items: z
    .array(
      z.object({
        name: z.string().min(1),
        variantName: z.string().optional(),
        image: z.string().optional(),
        unitAmountUsd: z.number().nonnegative(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
  discountUsd: z.number().nonnegative().default(0),
  shippingUsd: z.number().nonnegative().default(0),
});

export async function POST(req: Request) {
  try {
    const stripe = getStripeClient();
    if (!stripe) {
      return NextResponse.json(
        { error: "Stripe is not configured on the server." },
        { status: 503 }
      );
    }

    const json = await req.json();
    const parsed = checkoutBodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      orderId,
      orderNumber,
      customerEmail,
      currency,
      locale,
      items,
      discountUsd,
      shippingUsd,
    } = parsed.data;

    const origin =
      req.headers.get("origin") ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000";

    const stripeCurrency = currency.toLowerCase() as "usd" | "mxn";

    const lineItems = items.map((item) => {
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
          unit_amount: toMinorUnits(item.unitAmountUsd, currency),
        },
        quantity: item.quantity,
      };
    });

    if (shippingUsd > 0) {
      lineItems.push({
        price_data: {
          currency: stripeCurrency,
          product_data: {
            name: locale === "es" ? "Envío Especializado" : "White-Glove Shipping",
          },
          unit_amount: toMinorUnits(shippingUsd, currency),
        },
        quantity: 1,
      });
    }

    let discounts: { coupon: string }[] | undefined;
    const discountMinor = toMinorUnits(discountUsd, currency);
    if (discountMinor > 0) {
      const coupon = await stripe.coupons.create({
        amount_off: discountMinor,
        currency: stripeCurrency,
        duration: "once",
        name: `NOMA HOME (${orderNumber})`,
      });
      discounts = [{ coupon: coupon.id }];
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: customerEmail,
      locale: locale === "es" ? "es" : "en",
      line_items: lineItems,
      ...(discounts ? { discounts } : {}),
      metadata: {
        orderId,
        orderNumber,
        currency,
      },
      success_url: `${origin}/order/${orderId}?session_id={CHECKOUT_SESSION_ID}&paid=1`,
      cancel_url: `${origin}/checkout?canceled=1`,
    });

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
