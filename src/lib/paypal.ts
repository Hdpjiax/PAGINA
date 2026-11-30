export type PayPalCurrency = "USD" | "MXN";

export const USD_TO_MXN_RATE = 20;

export function toPayPalAmount(
  amountUsd: number,
  currency: PayPalCurrency
): string {
  const converted = currency === "MXN" ? amountUsd * USD_TO_MXN_RATE : amountUsd;
  return Math.max(0, converted).toFixed(2);
}

export function getPayPalApiBase(): string {
  return process.env.PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";
}

export function getPayPalCredentials(): {
  clientId: string | undefined;
  clientSecret: string | undefined;
} {
  return {
    clientId:
      process.env.PAYPAL_CLIENT_ID || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
    clientSecret: process.env.PAYPAL_CLIENT_SECRET,
  };
}

export async function getPayPalAccessToken(): Promise<string> {
  const { clientId, clientSecret } = getPayPalCredentials();
  if (!clientId || !clientSecret) {
    throw new Error(
      "PayPal credentials (NEXT_PUBLIC_PAYPAL_CLIENT_ID & PAYPAL_CLIENT_SECRET) are not configured on the server."
    );
  }

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const res = await fetch(`${getPayPalApiBase()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PayPal OAuth error: ${res.status} ${text}`);
  }

  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error("PayPal OAuth did not return an access_token.");
  }
  return data.access_token;
}
