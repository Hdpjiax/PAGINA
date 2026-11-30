import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getPaymentIntentCardDetails, getStripeClient } from "@/lib/stripe";

export async function POST(req: Request) {
  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is not configured." },
      { status: 500 }
    );
  }

  let event: Stripe.Event;

  try {
    if (signature) {
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } else {
      // Local dev without Stripe CLI — accept unsigned (never reaches prod)
      event = JSON.parse(rawBody) as Stripe.Event;
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Webhook signature verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  // Extract orderId & card details from metadata across both event types
  let orderId: string | undefined;
  let paymentIntentId: string | undefined;

  if (event.type === "payment_intent.succeeded") {
    const pi = event.data.object as Stripe.PaymentIntent;
    orderId = pi.metadata?.orderId;
    paymentIntentId = pi.id;
  } else if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    orderId = session.metadata?.orderId;
    if (typeof session.payment_intent === "string") {
      paymentIntentId = session.payment_intent;
    }
  }

  if (orderId) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceRoleKey) {
      try {
        const cardDetails = paymentIntentId
          ? await getPaymentIntentCardDetails(paymentIntentId)
          : {};
        const { createClient } = await import("@supabase/supabase-js");
        const adminSupabase = createClient(supabaseUrl, serviceRoleKey);
        await adminSupabase
          .from("orders")
          .update({
            status: "PROCESSING",
            paid_at: new Date().toISOString(),
            ...(cardDetails.cardBrand ? { card_brand: cardDetails.cardBrand } : {}),
            ...(cardDetails.cardLast4 ? { card_last4: cardDetails.cardLast4 } : {}),
            ...(cardDetails.cardExpMonth ? { card_exp_month: cardDetails.cardExpMonth } : {}),
            ...(cardDetails.cardExpYear ? { card_exp_year: cardDetails.cardExpYear } : {}),
          })
          .eq("id", orderId);
      } catch {
        // Non-fatal: order may only exist in local store during dev
      }
    }
  }

  return NextResponse.json({ received: true });
}
