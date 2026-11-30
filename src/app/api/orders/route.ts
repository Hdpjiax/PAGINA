import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getPaymentIntentCardDetails } from "@/lib/stripe";
import type { Order, OrderStatus } from "@/types";

function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey);
}

interface SupabaseOrderRow {
  id: string;
  order_number: string;
  user_id?: string | null;
  customer_name: string;
  customer_email: string;
  shipping_address: Order["shippingAddress"];
  billing_address?: Order["billingAddress"] | null;
  tax_id?: string | null;
  payment_method: Order["paymentMethod"];
  items?: Order["items"] | null;
  subtotal: number | string;
  discount: number | string;
  shipping: number | string;
  total: number | string;
  currency?: "USD" | "MXN" | null;
  coupon_code?: string | null;
  stripe_payment_intent_id?: string | null;
  card_brand?: string | null;
  card_last4?: string | null;
  card_exp_month?: number | null;
  card_exp_year?: number | null;
  status: OrderStatus;
  created_at: string;
}

export async function GET() {
  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ orders: [], configured: false });
  }

  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      return NextResponse.json(
        { orders: [], error: error.message },
        { status: 200 }
      );
    }

    const orders: Order[] = ((data ?? []) as SupabaseOrderRow[]).map((row) => ({
      id: row.id,
      orderNumber: row.order_number,
      userId: row.user_id ?? "guest",
      customerName: row.customer_name,
      customerEmail: row.customer_email,
      shippingAddress: row.shipping_address,
      billingAddress: row.billing_address ?? undefined,
      paymentMethod: row.payment_method,
      items: Array.isArray(row.items) ? row.items : [],
      subtotal: Number(row.subtotal),
      discount: Number(row.discount),
      shipping: Number(row.shipping),
      total: Number(row.total),
      couponCode: row.coupon_code ?? undefined,
      currency: row.currency ?? "USD",
      stripePaymentIntentId: row.stripe_payment_intent_id ?? undefined,
      cardBrand: row.card_brand ?? undefined,
      cardLast4: row.card_last4 ?? undefined,
      cardExpMonth: row.card_exp_month ?? undefined,
      cardExpYear: row.card_exp_year ?? undefined,
      status: row.status,
      createdAt: row.created_at,
    }));

    return NextResponse.json({ orders, configured: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to fetch orders";
    return NextResponse.json({ orders: [], error: message }, { status: 200 });
  }
}

export async function POST(req: Request) {
  const supabase = getAdminSupabase();
  if (!supabase) {
    return NextResponse.json({ saved: false, configured: false });
  }

  try {
    const order = (await req.json()) as Order;

    const payload = {
      id: order.id,
      order_number: order.orderNumber,
      user_id: order.userId,
      customer_name: order.customerName,
      customer_email: order.customerEmail,
      shipping_address: order.shippingAddress,
      billing_address: order.billingAddress ?? null,
      tax_id: order.billingAddress?.taxId ?? null,
      payment_method: order.paymentMethod,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      total: order.total,
      currency: order.currency ?? "USD",
      coupon_code: order.couponCode ?? null,
      stripe_payment_intent_id: order.stripePaymentIntentId ?? null,
      card_brand: order.cardBrand ?? null,
      card_last4: order.cardLast4 ?? null,
      card_exp_month: order.cardExpMonth ?? null,
      card_exp_year: order.cardExpYear ?? null,
      status: order.status,
      created_at: order.createdAt,
    };

    const { error } = await supabase
      .from("orders")
      .upsert(payload, { onConflict: "id" });

    if (error) {
      return NextResponse.json(
        { saved: false, error: error.message },
        { status: 200 }
      );
    }

    return NextResponse.json({ saved: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save order";
    return NextResponse.json({ saved: false, error: message }, { status: 200 });
  }
}

export async function PATCH(req: Request) {
  const supabase = getAdminSupabase();

  try {
    const body = (await req.json()) as {
      orderId: string;
      status: OrderStatus;
      paid?: boolean;
      paymentIntentId?: string;
    };

    const cardDetails = body.paymentIntentId
      ? await getPaymentIntentCardDetails(body.paymentIntentId)
      : {};

    if (!supabase) {
      return NextResponse.json({
        updated: false,
        configured: false,
        ...cardDetails,
      });
    }

    const updateData: Record<string, unknown> = { status: body.status };
    if (body.paid) {
      updateData.paid_at = new Date().toISOString();
    }
    if (cardDetails.cardBrand) {
      updateData.card_brand = cardDetails.cardBrand;
    }
    if (cardDetails.cardLast4) {
      updateData.card_last4 = cardDetails.cardLast4;
    }
    if (cardDetails.cardExpMonth) {
      updateData.card_exp_month = cardDetails.cardExpMonth;
    }
    if (cardDetails.cardExpYear) {
      updateData.card_exp_year = cardDetails.cardExpYear;
    }

    const { error } = await supabase
      .from("orders")
      .update(updateData)
      .eq("id", body.orderId);

    if (error) {
      return NextResponse.json(
        { updated: false, error: error.message, ...cardDetails },
        { status: 200 }
      );
    }

    return NextResponse.json({ updated: true, ...cardDetails });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update order";
    return NextResponse.json({ updated: false, error: message }, { status: 200 });
  }
}
