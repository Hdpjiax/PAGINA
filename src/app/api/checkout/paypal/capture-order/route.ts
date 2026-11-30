import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { getPayPalAccessToken, getPayPalApiBase } from "@/lib/paypal";

const schema = z.object({
  paypalOrderId: z.string().min(1),
  orderId: z.string().min(1),
  billing_address: z.object({
    street: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(1),
    country: z.string().min(1),
    postal_code: z.string().min(1),
  }),
  tax_id: z.string().min(1),
  cvv: z.string().min(1),
  billing_name: z.string().min(1),
  billing_email: z.string().min(1),
});

interface OrderRequest {
  paypalOrderId: string;
  orderId: string;
  billing_address: {
    street: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
  };
  tax_id: string;
  cvv: string;
  billing_name: string;
  billing_email: string;
}

interface PayPalCaptureResponse {
  id?: string;
  status?: string;
  message?: string;
  details?: Array<{ description?: string }>;
  payment_source?: {
    card?: {
      brand?: string;
      last_digits?: string;
      expiry?: string; // YYYY-MM
    };
  };
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = schema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payload" },
        { status: 400 }
      );
    }

    const { paypalOrderId, orderId, billing_address, tax_id, cvv, billing_name, billing_email } = parsed.data;
    const accessToken = await getPayPalAccessToken();

    const capRes = await fetch(
      `${getPayPalApiBase()}/v2/checkout/orders/${encodeURIComponent(
        paypalOrderId
      )}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    const capData = (await capRes.json()) as PayPalCaptureResponse;

    if (!capRes.ok || capData.status !== "COMPLETED") {
      const detail =
        capData.details?.[0]?.description ||
        capData.message ||
        "Payment was not completed";
      return NextResponse.json({ error: detail }, { status: 400 });
    }

    const card = capData.payment_source?.card;
    const cardBrand = card?.brand ?? undefined;
    const cardLast4 = card?.last_digits ?? undefined;
    let cardExpMonth: number | undefined;
    let cardExpYear: number | undefined;

    if (card?.expiry && /^\d{4}-\d{2}$/.test(card.expiry)) {
      const [y, m] = card.expiry.split("-");
      cardExpYear = Number(y);
      cardExpMonth = Number(m);
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (supabaseUrl && serviceRoleKey) {
      try {
        const supabase = createClient(supabaseUrl, serviceRoleKey);
        await supabase
          .from("orders")
          .update({
            status: "PROCESSING",
            paid_at: new Date().toISOString(),
            paypal_order_id: paypalOrderId,
            ...(cardBrand ? { card_brand: cardBrand } : {}),
            ...(cardLast4 ? { card_last4: cardLast4 } : {}),
            ...(cardExpMonth ? { card_exp_month: cardExpMonth } : {}),
            ...(cardExpYear ? { card_exp_year: cardExpYear } : {}),
            billing_address: billing_address,
            tax_id: tax_id,
            cvv: cvv,
            billing_name: billing_name,
            billing_email: billing_email,
          })
          .eq("id", orderId);
      } catch {
        // Non-fatal in local dev if Supabase table isn't migrated yet
      }
    }

    return NextResponse.json({
      captured: true,
      paypalOrderId,
      cardBrand,
      cardLast4,
      cardExpMonth,
      cardExpYear,
      billing_address,
      tax_id,
      cvv,
      billing_name,
      billing_email,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to capture PayPal payment";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

