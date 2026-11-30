"use client";

import React, { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";

import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { ArrowLeft, ShoppingBag, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { CheckoutStepper } from "@/components/checkout/CheckoutStepper";
import { ShippingForm } from "@/components/checkout/ShippingForm";
import {
  PaymentSelector,
  type PaymentSelectorHandle,
} from "@/components/checkout/PaymentSelector";
import { OrderSummaryCard } from "@/components/checkout/OrderSummaryCard";
import { useTranslation } from "@/i18n/useTranslation";
import { useCartStore, getCouponDiscountRate } from "@/store/useCartStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useOrdersStore } from "@/store/useOrdersStore";
import {
  GEO_DATA,
  isValidPostalCode,
  lookupPostalCode,
  type SupportedCountry,
} from "@/data/geoData";
import type { PayPalCurrency } from "@/lib/paypal";

const contactSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(3)
    .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/),
  email: z.string().trim().email(),
  phone: z
    .string()
    .trim()
    .refine((val) => {
      const digits = val.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    }),
  street: z.string().trim().min(5),
});

export default function CheckoutPage() {
  const router = useRouter();
  const {
    locale,
    currency: stripeCurrency,
    setCurrency: setStripeCurrency,
    t,
  } = useTranslation();
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const clearCart = useCartStore((s) => s.clearCart);
  const products = useCatalogStore((s) => s.products);
  const updateProduct = useCatalogStore((s) => s.updateProduct);
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const createOrder = useOrdersStore((s) => s.createOrder);
  const updateOrderStatus = useOrdersStore((s) => s.updateOrderStatus);
  const setOrderCardDetails = useOrdersStore((s) => s.setOrderCardDetails);

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;
  const defaultAddr =
    currentUser?.addresses.find((a) => a.isDefault) ??
    currentUser?.addresses[0];

  const [recipientName, setRecipientName] = useState(
    defaultAddr?.recipientName ?? currentUser?.fullName ?? ""
  );
  const [email, setEmail] = useState(currentUser?.email ?? "");
  const [phoneCode, setPhoneCode] = useState("+52");
  const [phone, setPhone] = useState(
    (defaultAddr?.phone ?? currentUser?.phone ?? "").replace(/^\+\d+\s*/, "")
  );
  const [countryCode, setCountryCode] = useState<SupportedCountry>(
    defaultAddr?.country === "United States" ? "US" : "MX"
  );
  const [stateName, setStateName] = useState(
    GEO_DATA[defaultAddr?.country === "United States" ? "US" : "MX"].states[0]
      .name
  );
  const [city, setCity] = useState(
    GEO_DATA[defaultAddr?.country === "United States" ? "US" : "MX"].states[0]
      .cities[0]
  );
  const [postalCode, setPostalCode] = useState(defaultAddr?.postalCode ?? "");
  const [zipLoading, setZipLoading] = useState(false);
  const [zipHint, setZipHint] = useState<string | null>(null);
  const [availableColonias, setAvailableColonias] = useState<string[]>([]);
  const [colonia, setColonia] = useState("Centro");
  const [street, setStreet] = useState(defaultAddr?.street ?? "");

  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billingCountry, setBillingCountry] = useState<SupportedCountry>("MX");
  const [billingState, setBillingState] = useState(GEO_DATA.MX.states[0].name);
  const [billingCity, setBillingCity] = useState(GEO_DATA.MX.states[0].cities[0]);
  const [billingZip, setBillingZip] = useState("");
  const [billingStreet, setBillingStreet] = useState("");
  const [taxId, setTaxId] = useState("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  // ── PayPal Card Fields state ───────────────────────────────────────────────
  const paymentRef = useRef<PaymentSelectorHandle | null>(null);
  const activeOrderIdRef = useRef<string | null>(null);

  // ── Derived totals ─────────────────────────────────────────────────────────
  const resolvedItems = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find((p) => p.id === item.productId);
          if (!product) return null;
          const variant =
            product.variants.find((v) => v.id === item.variantId) ??
            product.variants[0];
          return { ...item, product, variant };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [items, products]
  );

  const subtotal = resolvedItems.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );
  const discount = Math.round(subtotal * getCouponDiscountRate(couponCode));
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 || afterDiscount >= 1200 ? 0 : 85;
  const total = afterDiscount + shipping;

  // ── Helper to build & persist a PENDING order before PayPal capture ────────
  const ensurePendingOrder = useCallback((): string => {
    if (activeOrderIdRef.current) return activeOrderIdRef.current;

    const orderItems = resolvedItems.map((i) => ({
      productId: i.product.id,
      variantId: i.variant?.id ?? "",
      productName: i.product.name,
      variantName: i.variant?.name ?? { es: "Estándar", en: "Standard" },
      image: i.variant?.image || i.product.images[0],
      price: i.product.price,
      quantity: i.quantity,
    }));

    const billingAddress = sameAsShipping
      ? {
          sameAsShipping: true,
          street: `${street.trim() || "Por definir"}, Col. ${colonia}`,
          city,
          state: stateName,
          postalCode: postalCode.trim() || "00000",
          country: GEO_DATA[countryCode].name,
          taxId: taxId.trim() || undefined,
        }
      : {
          sameAsShipping: false,
          street: billingStreet.trim() || "Por definir",
          city: billingCity,
          state: billingState,
          postalCode: billingZip.trim() || "00000",
          country: GEO_DATA[billingCountry].name,
          taxId: taxId.trim() || undefined,
        };

    const order = createOrder({
      userId: currentUser?.id ?? "guest",
      customerName: recipientName.trim() || "Cliente NOMA",
      customerEmail: email.trim().toLowerCase() || "guest@nomahome.us",
      shippingAddress: {
        label: defaultAddr?.label ?? "Envío",
        recipientName: recipientName.trim() || "Cliente NOMA",
        street: `${street.trim() || "Por definir"}, Col. ${colonia}`,
        city,
        state: stateName,
        postalCode: postalCode.trim() || "00000",
        country: GEO_DATA[countryCode].name,
        phone: `${phoneCode} ${phone.trim()}`,
      },
      billingAddress,
      paymentMethod: "CARD",
      items: orderItems,
      subtotal,
      discount,
      shipping,
      total,
      couponCode: couponCode ?? undefined,
      currency: stripeCurrency,
    });

    activeOrderIdRef.current = order.id;
    return order.id;
  }, [
    resolvedItems,
    sameAsShipping,
    street,
    colonia,
    city,
    stateName,
    postalCode,
    countryCode,
    taxId,
    billingStreet,
    billingCity,
    billingState,
    billingZip,
    billingCountry,
    createOrder,
    currentUser?.id,
    recipientName,
    email,
    defaultAddr?.label,
    phoneCode,
    phone,
    subtotal,
    discount,
    shipping,
    total,
    couponCode,
    stripeCurrency,
  ]);

  const createPayPalOrder = useCallback(async (): Promise<string> => {
    const orderId = ensurePendingOrder();
    const res = await fetch("/api/checkout/paypal/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        currency: stripeCurrency,
        couponCode: couponCode ?? null,
        shippingUsd: shipping,
        items: resolvedItems.map((i) => ({
          productId: i.product.id,
          unitAmountUsd: i.product.price,
          quantity: i.quantity,
        })),
      }),
    });

    const data = (await res.json()) as {
      paypalOrderId?: string;
      error?: string;
    };
    if (!res.ok || !data.paypalOrderId) {
      throw new Error(data.error ?? "Could not create PayPal order");
    }
    return data.paypalOrderId;
  }, [ensurePendingOrder, stripeCurrency, couponCode, shipping, resolvedItems]);

  const onPayPalApprove = useCallback(
    async (paypalOrderId: string) => {
      const orderId = ensurePendingOrder();
      const capRes = await fetch("/api/checkout/paypal/capture-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paypalOrderId, orderId }),
      });

      const capData = (await capRes.json()) as {
        captured?: boolean;
        cardBrand?: string;
        cardLast4?: string;
        cardExpMonth?: number;
        cardExpYear?: number;
        error?: string;
      };

      if (!capRes.ok || !capData.captured) {
        setIsProcessing(false);
        toast.error(capData.error ?? "Payment capture failed");
        return;
      }

      updateOrderStatus(orderId, "PROCESSING", true, true);
      if (
        capData.cardBrand ||
        capData.cardLast4 ||
        capData.cardExpMonth ||
        capData.cardExpYear
      ) {
        setOrderCardDetails(
          orderId,
          capData.cardBrand,
          capData.cardLast4,
          capData.cardExpMonth,
          capData.cardExpYear
        );
      }

      for (const item of resolvedItems) {
        if (!item.variant) continue;
        updateProduct(item.product.id, {
          variants: item.product.variants.map((v) =>
            v.id === item.variant!.id
              ? { ...v, stock: Math.max(0, v.stock - item.quantity) }
              : v
          ),
        });
      }
      clearCart();

      confetti({
        particleCount: 75,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#C67D53", "#1C1917", "#E7E2DA"],
      });

      toast.success(t.checkout.orderSuccessTitle);
      router.push(`/order/${orderId}?payment=approved`);
    },
    [
      ensurePendingOrder,
      updateOrderStatus,
      setOrderCardDetails,
      resolvedItems,
      updateProduct,
      clearCart,
      t.checkout.orderSuccessTitle,
      router,
    ]
  );

  const onPayPalError = useCallback((message: string) => {
    setIsProcessing(false);
    toast.error(message);
  }, []);

  // ── Geo helpers ────────────────────────────────────────────────────────────
  const handleCountryChange = (next: SupportedCountry) => {
    setCountryCode(next);
    setPhoneCode(next === "US" ? "+1" : "+52");
    const firstState = GEO_DATA[next].states[0];
    setStateName(firstState.name);
    setCity(firstState.cities[0]);
    setAvailableColonias([]);
    setColonia("Centro");
    setZipHint(null);
  };

  const handleStateChange = (nextState: string) => {
    setStateName(nextState);
    const found = GEO_DATA[countryCode].states.find((s) => s.name === nextState);
    if (found) setCity(found.cities[0]);
  };

  const handleBillingCountryChange = (next: SupportedCountry) => {
    setBillingCountry(next);
    const firstState = GEO_DATA[next].states[0];
    setBillingState(firstState.name);
    setBillingCity(firstState.cities[0]);
  };

  const handleBillingStateChange = (nextState: string) => {
    setBillingState(nextState);
    const found = GEO_DATA[billingCountry].states.find(
      (s) => s.name === nextState
    );
    if (found) setBillingCity(found.cities[0]);
  };

  const handlePostalCodeChange = async (val: string) => {
    setPostalCode(val);
    setZipHint(null);
    const clean = val.trim();
    if (/^\d{5}$/.test(clean)) {
      setZipLoading(true);
      const res = await lookupPostalCode(clean, countryCode);
      setZipLoading(false);
      if (res) {
        setStateName(res.state);
        setCity(res.city);
        setAvailableColonias(res.colonias);
        if (res.colonias[0]) setColonia(res.colonias[0]);
        setZipHint(`${res.colonias[0] ?? res.city}, ${res.state}`);
      }
    }
  };

  // ── Submit handler ─────────────────────────────────────────────────────────
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    const errs: Record<string, string> = {};

    const parsedContact = contactSchema.safeParse({
      recipientName,
      email,
      phone,
      street,
    });

    if (!parsedContact.success) {
      for (const issue of parsedContact.error.issues) {
        const key = String(issue.path[0]);
        errs[key] =
          locale === "es" ? "Dato inválido o incompleto." : "Invalid or incomplete.";
      }
    }

    if (!isValidPostalCode(postalCode, countryCode)) {
      errs.postalCode =
        locale === "es" ? "Código postal inválido." : "Invalid postal code.";
    }

    if (!sameAsShipping) {
      if (billingStreet.trim().length < 5) {
        errs.billingStreet =
          locale === "es" ? "Dirección fiscal requerida." : "Billing street required.";
      }
      if (!isValidPostalCode(billingZip, billingCountry)) {
        errs.billingZip =
          locale === "es" ? "CP de facturación inválido." : "Invalid billing ZIP.";
      }
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      toast.error(
        locale === "es"
          ? "Revisa los campos marcados en rojo."
          : "Please review the highlighted fields."
      );
      return;
    }

    if (!paymentRef.current) {
      toast.error(
        locale === "es"
          ? "El formulario de pago aún no está listo. Espera un momento."
          : "Payment form is not ready yet. Please wait."
      );
      return;
    }

    setIsProcessing(true);
    ensurePendingOrder();

    try {
      const { error } = await paymentRef.current.submitCardFields();

      if (error) {
        setIsProcessing(false);
        toast.error(error);
        return;
      }
      // onPayPalApprove handles capture, stock decrement, confetti and navigation
    } catch (err) {
      setIsProcessing(false);
      toast.error(
        err instanceof Error
          ? err.message
          : locale === "es"
          ? "No se pudo completar el pago."
          : "Could not complete payment."
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-8 lg:px-12 pt-32 pb-24">
        {resolvedItems.length === 0 ? (
          <div className="mx-auto max-w-md py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F3EFE9] text-[#C67D53]">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-serif text-2xl text-[#1C1917]">
              {t.cart.emptyTitle}
            </h1>
            <p className="mt-2 text-sm text-[#78716C]">{t.cart.emptySubtitle}</p>
            <Link href="/" className="mt-6 inline-block">
              <Button variant="primary" size="lg">
                {t.cart.exploreBtn}
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#78716C] hover:text-[#1C1917]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {t.admin.backToStore}
                </Link>
                <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-[#1C1917]">
                  {t.checkout.title}
                </h1>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-[#E7E2DA] bg-white px-4 py-2 text-xs text-[#78716C]">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                {locale === "es"
                  ? "Pasarela Cifrada SSL · 256-bit"
                  : "256-bit SSL Encrypted Gateway"}
              </div>
            </div>

            <CheckoutStepper currentStep={isProcessing ? 3 : 2} />

            <form
              onSubmit={handlePlaceOrder}
              noValidate
              className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12"
            >
              <div className="space-y-8 lg:col-span-7 min-w-0">
                <ShippingForm
                  recipientName={recipientName}
                  setRecipientName={setRecipientName}
                  email={email}
                  setEmail={setEmail}
                  phoneCode={phoneCode}
                  setPhoneCode={setPhoneCode}
                  phone={phone}
                  setPhone={setPhone}
                  countryCode={countryCode}
                  onCountryChange={handleCountryChange}
                  postalCode={postalCode}
                  onPostalCodeChange={handlePostalCodeChange}
                  zipLoading={zipLoading}
                  zipHint={zipHint}
                  stateName={stateName}
                  onStateChange={handleStateChange}
                  city={city}
                  setCity={setCity}
                  availableColonias={availableColonias}
                  colonia={colonia}
                  setColonia={setColonia}
                  street={street}
                  setStreet={setStreet}
                  sameAsShipping={sameAsShipping}
                  setSameAsShipping={setSameAsShipping}
                  billingCountry={billingCountry}
                  onBillingCountryChange={handleBillingCountryChange}
                  billingState={billingState}
                  onBillingStateChange={handleBillingStateChange}
                  billingCity={billingCity}
                  setBillingCity={setBillingCity}
                  billingZip={billingZip}
                  setBillingZip={setBillingZip}
                  billingStreet={billingStreet}
                  setBillingStreet={setBillingStreet}
                  taxId={taxId}
                  setTaxId={setTaxId}
                  fieldErrors={fieldErrors}
                />

                <PaymentSelector
                  currency={stripeCurrency}
                  setCurrency={(cur: PayPalCurrency) => {
                    setStripeCurrency(cur);
                  }}
                  controlRef={paymentRef}
                  createPayPalOrder={createPayPalOrder}
                  onPayPalApprove={onPayPalApprove}
                  onPayPalError={onPayPalError}
                />
              </div>

              <div className="lg:col-span-5 min-w-0">
                <OrderSummaryCard
                  items={resolvedItems}
                  subtotal={subtotal}
                  discount={discount}
                  shipping={shipping}
                  total={total}
                  couponCode={couponCode}
                  isProcessing={isProcessing}
                  clientSecretReady={Boolean(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID)}
                  currency={stripeCurrency}
                />
              </div>
            </form>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
