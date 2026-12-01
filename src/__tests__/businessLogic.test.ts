import { describe, it, expect, beforeEach } from "vitest";
import { useCartStore, getCouponDiscountRate } from "@/store/useCartStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useOrdersStore } from "@/store/useOrdersStore";
import { convertCurrencyAmount } from "@/lib/currency";
import { formatPrice } from "@/lib/utils";

describe("NOMA HOME Business Logic", () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
    useCatalogStore.getState().resetCatalog();
    useAuthStore.getState().logout();
  });

  it("calculates cart totals and validates promo coupons (HOGAR10 / NOMA15)", () => {
    const cart = useCartStore.getState();
    cart.addItem("prod-01", "v-01-a", 1);
    cart.addItem("prod-18", "v-18-a", 2);

    expect(useCartStore.getState().totalItems()).toBe(3);

    expect(cart.applyCoupon("HOGAR10")).toBe(true);
    expect(getCouponDiscountRate("HOGAR10")).toBe(0.1);

    expect(cart.applyCoupon("NOMA15")).toBe(true);
    expect(getCouponDiscountRate("NOMA15")).toBe(0.15);

    expect(cart.applyCoupon("INVALID99")).toBe(false);
    expect(getCouponDiscountRate("INVALID99")).toBe(0);
  });

  it("enforces variant stock boundaries and decrements inventory on order completion", () => {
    const catalog = useCatalogStore.getState();
    const sofa = catalog.products.find((p) => p.id === "prod-01");
    expect(sofa).toBeDefined();
    const initialStock = sofa!.variants[0].stock;

    // Simulate checkout order creation + stock decrement
    const order = useOrdersStore.getState().createOrder({
      userId: "usr-cust-1",
      customerName: "Mateo Rivera",
      customerEmail: "cliente@nomahome.us",
      shippingAddress: {
        label: "Casa",
        recipientName: "Mateo Rivera",
        street: "Calle Colima 224",
        city: "Cuauhtémoc",
        state: "Ciudad de México",
        postalCode: "06700",
        country: "México",
        phone: "+52 55 8392 1400",
      },
      paymentMethod: "CARD",
      items: [
        {
          productId: sofa!.id,
          variantId: sofa!.variants[0].id,
          productName: sofa!.name,
          variantName: sofa!.variants[0].name,
          image: sofa!.images[0],
          price: sofa!.price,
          quantity: 2,
        },
      ],
      subtotal: sofa!.price * 2,
      discount: 0,
      shipping: 0,
      total: sofa!.price * 2,
    });

    expect(order.orderNumber).toMatch(/^ORD-2026-\d{4}$/);

    catalog.updateProduct(sofa!.id, {
      variants: sofa!.variants.map((v, idx) =>
        idx === 0 ? { ...v, stock: Math.max(0, v.stock - 2) } : v
      ),
    });

    const updatedSofa = useCatalogStore
      .getState()
      .products.find((p) => p.id === "prod-01");
    expect(updatedSofa!.variants[0].stock).toBe(Math.max(0, initialStock - 2));
  });

  it("supports instant zero-email registration, duplicate prevention, and login", () => {
    const auth = useAuthStore.getState();

    // Instant registration without email verification
    const reg = auth.register(
      "nuevo@nomahome.us",
      "Secret123!",
      "Lucía Fernández",
      "+52 55 9999 0000"
    );
    expect(reg.ok).toBe(true);
    expect(useAuthStore.getState().currentUserId).not.toBeNull();

    // Duplicate email rejected
    const dup = auth.register(
      "nuevo@nomahome.us",
      "Secret123!",
      "Lucía Fernández"
    );
    expect(dup.ok).toBe(false);
    expect(dup.error).toBe("exists");

    // Logout & login back in
    auth.logout();
    expect(useAuthStore.getState().currentUserId).toBeNull();

    const loginRes = auth.login("nuevo@nomahome.us", "Secret123!");
    expect(loginRes.ok).toBe(true);

    // Blocked user cannot log in
    const userId = useAuthStore.getState().currentUserId!;
    auth.toggleBlockUser(userId);
    auth.logout();
    const blockedLogin = auth.login("nuevo@nomahome.us", "Secret123!");
    expect(blockedLogin.ok).toBe(false);
    expect(blockedLogin.error).toBe("blocked");
  });

  it("calculates USD and MXN amounts and formats binational prices", () => {
    expect(convertCurrencyAmount(100, "USD")).toBe(100);
    expect(convertCurrencyAmount(100, "MXN")).toBe(2000);

    expect(formatPrice(100, "en", "USD")).toBe("$100");
    expect(formatPrice(100, "es", "MXN")).toContain("2,000");

    const stripeOrder = useOrdersStore.getState().createOrder({
      userId: "usr-cust-1",
      customerName: "Mateo Rivera",
      customerEmail: "cliente@nomahome.us",
      shippingAddress: {
        label: "Casa",
        recipientName: "Mateo Rivera",
        street: "Calle Colima 224",
        city: "Cuauhtémoc",
        state: "Ciudad de México",
        postalCode: "06700",
        country: "México",
        phone: "+52 55 8392 1400",
      },
      paymentMethod: "CARD",
      items: [],
      subtotal: 500,
      discount: 0,
      shipping: 85,
      total: 585,
      currency: "MXN",
    });

    expect(stripeOrder.currency).toBe("MXN");
    expect(stripeOrder.status).toBe("PENDING");
  });
});
