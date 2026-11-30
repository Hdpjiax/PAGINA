/**
 * Server-safe coupon discount lookup (no "use client" / Zustand dependency).
 * Keep in sync with INITIAL_COUPONS in usePromotionsStore.ts.
 */
const SERVER_COUPON_RATES: Record<string, number> = {
  HOGAR10: 0.1,
  NOMA15: 0.15,
};

export function getServerCouponDiscountRate(
  code: string | null | undefined
): number {
  if (!code) return 0;
  const normalized = code.trim().toUpperCase();
  return SERVER_COUPON_RATES[normalized] ?? 0;
}
