"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import {
  ArrowLeft,
  CreditCard,
  Landmark,
  Banknote,
  Lock,
  ShoppingBag,
  ShieldCheck,
  Copy,
  Check,
} from "lucide-react";
import { z } from "zod";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useTranslation } from "@/i18n/useTranslation";
import { useCartStore, getCouponDiscountRate } from "@/store/useCartStore";
import { useCatalogStore } from "@/store/useCatalogStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useOrdersStore } from "@/store/useOrdersStore";
import {
  GEO_DATA,
  isValidPostalCode,
  type SupportedCountry,
} from "@/data/geoData";
import { cn, formatPrice } from "@/lib/utils";
import type { PaymentMethod } from "@/types";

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

const cardSchema = z.object({
  cardHolder: z.string().trim().min(3),
  cardNumber: z
    .string()
    .refine(
      (v) =>
        v.replace(/\D/g, "").length >= 15 && v.replace(/\D/g, "").length <= 16
    ),
  cardExpiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/),
  cardCvv: z.string().regex(/^\d{3,4}$/),
});

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

function detectCardBrand(num: string): string {
  const d = num.replace(/\D/g, "");
  if (d.startsWith("4")) return "VISA";
  if (d.startsWith("5")) return "MASTERCARD";
  if (d.startsWith("3")) return "AMEX";
  return "ATELIER CARD";
}

export default function CheckoutPage() {
  const router = useRouter();
  const { locale, t, localize } = useTranslation();
  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const clearCart = useCartStore((s) => s.clearCart);
  const products = useCatalogStore((s) => s.products);
  const updateProduct = useCatalogStore((s) => s.updateProduct);
  const accounts = useAuthStore((s) => s.accounts);
  const currentUserId = useAuthStore((s) => s.currentUserId);
  const createOrder = useOrdersStore((s) => s.createOrder);

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;
  const defaultAddr =
    currentUser?.addresses.find((a) => a.isDefault) ??
    currentUser?.addresses[0];

  // Contact & Shipping
  const [recipientName, setRecipientName] = useState(
    defaultAddr?.recipientName ?? currentUser?.fullName ?? ""
  );
  const [email, setEmail] = useState(currentUser?.email ?? "");
  const [phone, setPhone] = useState(
    defaultAddr?.phone ?? currentUser?.phone ?? ""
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
  const [zipHint, setZipHint] = useState<string | null>(null);
  const [street, setStreet] = useState(defaultAddr?.street ?? "");

  // Billing Address
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billingCountry, setBillingCountry] = useState<SupportedCountry>("MX");
  const [billingState, setBillingState] = useState(GEO_DATA.MX.states[0].name);
  const [billingCity, setBillingCity] = useState(
    GEO_DATA.MX.states[0].cities[0]
  );
  const [billingZip, setBillingZip] = useState("");
  const [billingStreet, setBillingStreet] = useState("");
  const [taxId, setTaxId] = useState("");

  // Payment Gateway
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CARD");
  const [cardHolder, setCardHolder] = useState(
    currentUser?.fullName?.toUpperCase() ?? ""
  );
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [isCvvFocused, setIsCvvFocused] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const currentGeo = GEO_DATA[countryCode];
  const currentStateObj =
    currentGeo.states.find((s) => s.name === stateName) ??
    currentGeo.states[0];

  const billingGeo = GEO_DATA[billingCountry];
  const billingStateObj =
    billingGeo.states.find((s) => s.name === billingState) ??
    billingGeo.states[0];

  const handleCountryChange = (next: SupportedCountry) => {
    setCountryCode(next);
    const firstState = GEO_DATA[next].states[0];
    setStateName(firstState.name);
    setCity(firstState.cities[0]);
    setZipHint(null);
  };

  const handleStateChange = (nextState: string) => {
    setStateName(nextState);
    const found = GEO_DATA[countryCode].states.find(
      (s) => s.name === nextState
    );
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

  // Free Zippopotam.us lookup (no API key, no cost)
  const handlePostalCodeChange = async (val: string) => {
    setPostalCode(val);
    setZipHint(null);
    const clean = val.trim();
    if (/^\d{5}$/.test(clean)) {
      try {
        const res = await fetch(
          `https://api.zippopotam.us/${countryCode.toLowerCase()}/${clean}`
        );
        if (res.ok) {
          const data = (await res.json()) as {
            places?: { "place name": string; state: string }[];
          };
          const place = data.places?.[0];
          if (place) {
            setZipHint(`${place["place name"]}, ${place.state}`);
          }
        }
      } catch {
        // Silent offline fallback
      }
    }
  };

  const resolvedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.id === item.variantId) ??
        product.variants[0];
      return { ...item, product, variant };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = resolvedItems.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );
  const discount = Math.round(subtotal * getCouponDiscountRate(couponCode));
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 || afterDiscount >= 1200 ? 0 : 85;
  const total = afterDiscount + shipping;

  const handleCopyClabe = () => {
    navigator.clipboard?.writeText("012180001928374655");
    toast.success(
      locale === "es"
        ? "CLABE copiada al portapapeles"
        : "CLABE copied to clipboard"
    );
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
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
        if (key === "recipientName") {
          errs.recipientName =
            locale === "es"
              ? "Nombre completo válido requerido."
              : "Valid full name required.";
        } else if (key === "email") {
          errs.email =
            locale === "es"
              ? "Correo electrónico inválido."
              : "Invalid email address.";
        } else if (key === "phone") {
          errs.phone =
            locale === "es"
              ? "Teléfono debe tener 10 a 15 dígitos."
              : "Phone must have 10–15 digits.";
        } else if (key === "street") {
          errs.street =
            locale === "es"
              ? "Ingresa calle y número."
              : "Enter street and number.";
        }
      }
    }

    if (!isValidPostalCode(postalCode, countryCode)) {
      errs.postalCode =
        countryCode === "MX"
          ? locale === "es"
            ? "Código postal de México requiere 5 dígitos."
            : "Mexico ZIP requires 5 digits."
          : locale === "es"
            ? "ZIP de EE.UU. inválido (ej. 10012)."
            : "Invalid US ZIP code (e.g. 10012).";
    }

    if (!sameAsShipping) {
      if (billingStreet.trim().length < 5) {
        errs.billingStreet =
          locale === "es"
            ? "Ingresa la dirección de facturación."
            : "Enter billing street address.";
      }
      if (!isValidPostalCode(billingZip, billingCountry)) {
        errs.billingZip =
          locale === "es"
            ? "Código postal de facturación inválido."
            : "Invalid billing postal code.";
      }
    }

    if (paymentMethod === "CARD") {
      const parsedCard = cardSchema.safeParse({
        cardHolder,
        cardNumber,
        cardExpiry,
        cardCvv,
      });
      if (!parsedCard.success) {
        for (const issue of parsedCard.error.issues) {
          const key = String(issue.path[0]);
          if (key === "cardHolder") {
            errs.cardHolder =
              locale === "es" ? "Ingresa el titular." : "Cardholder required.";
          } else if (key === "cardNumber") {
            errs.cardNumber =
              locale === "es"
                ? "Número de tarjeta de 15–16 dígitos."
                : "Enter 15–16 card digits.";
          } else if (key === "cardExpiry") {
            errs.cardExpiry =
              locale === "es" ? "Formato MM/AA." : "Format MM/YY.";
          } else if (key === "cardCvv") {
            errs.cardCvv =
              locale === "es" ? "CVV de 3–4 dígitos." : "3–4 digit CVV.";
          }
        }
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

    setIsProcessing(true);

    setTimeout(() => {
      const orderItems = resolvedItems.map((i) => ({
        productId: i.product.id,
        variantId: i.variant?.id ?? "",
        productName: i.product.name,
        variantName: i.variant?.name ?? { es: "Estándar", en: "Standard" },
        image: i.variant?.image || i.product.images[0],
        price: i.product.price,
        quantity: i.quantity,
      }));

      const order = createOrder({
        userId: currentUser?.id ?? "guest",
        customerName: recipientName.trim(),
        customerEmail: email.trim().toLowerCase(),
        shippingAddress: {
          label: defaultAddr?.label ?? "Envío",
          recipientName: recipientName.trim(),
          street: street.trim(),
          city,
          state: stateName,
          postalCode: postalCode.trim(),
          country: currentGeo.name,
          phone: phone.trim(),
        },
        paymentMethod,
        items: orderItems,
        subtotal,
        discount,
        shipping,
        total,
        couponCode: couponCode ?? undefined,
      });

      for (const item of resolvedItems) {
        if (!item.variant) continue;
        updateProduct(item.product.id, {
          variants: item.product.variants.map((v) =>
            v.id === item.variant.id
              ? { ...v, stock: Math.max(0, v.stock - item.quantity) }
              : v
          ),
        });
      }

      clearCart();
      setIsProcessing(false);

      confetti({
        particleCount: 75,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#C67D53", "#1C1917", "#E7E2DA"],
      });

      toast.success(t.checkout.orderSuccessTitle);
      router.push(`/order/${order.id}`);
    }, 900);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Navbar overHero={false} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-32 pb-20 sm:px-6 lg:px-8">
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
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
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

            <form
              onSubmit={handlePlaceOrder}
              noValidate
              className="grid grid-cols-1 gap-10 lg:grid-cols-12"
            >
              {/* Left: Shipping, Billing & Payment */}
              <div className="space-y-8 lg:col-span-7">
                {/* 1. Fast Shipping Form with Cascading Selects */}
                <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm">
                  <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                    1. {t.checkout.shippingTitle}
                  </h2>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label={t.auth.fullName}
                      value={recipientName}
                      error={fieldErrors.recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Mateo Rivera"
                    />
                    <Input
                      label={t.auth.email}
                      type="email"
                      value={email}
                      error={fieldErrors.email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                    />
                    <Input
                      label={locale === "es" ? "Teléfono" : "Phone"}
                      type="tel"
                      value={phone}
                      error={fieldErrors.phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+52 55 1234 5678"
                    />

                    {/* Country Select */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                        {locale === "es" ? "País" : "Country"}
                      </label>
                      <select
                        value={countryCode}
                        onChange={(e) =>
                          handleCountryChange(e.target.value as SupportedCountry)
                        }
                        className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
                      >
                        <option value="MX">México</option>
                        <option value="US">United States</option>
                      </select>
                    </div>

                    {/* State Select */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                        {locale === "es" ? "Estado" : "State"}
                      </label>
                      <select
                        value={stateName}
                        onChange={(e) => handleStateChange(e.target.value)}
                        className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
                      >
                        {currentGeo.states.map((st) => (
                          <option key={st.name} value={st.name}>
                            {st.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* City Select */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                        {locale === "es" ? "Ciudad / Alcaldía" : "City"}
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917] focus:border-[#C67D53] focus:outline-none"
                      >
                        {currentStateObj.cities.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Postal Code with Free Zippopotam verification */}
                    <div>
                      <Input
                        label={t.store.postalCode}
                        value={postalCode}
                        error={fieldErrors.postalCode}
                        onChange={(e) => handlePostalCodeChange(e.target.value)}
                        placeholder={currentGeo.zipPlaceholder}
                      />
                      {zipHint && (
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                          <Check className="h-3 w-3" />
                          {zipHint}
                        </p>
                      )}
                    </div>

                    <Input
                      label={
                        locale === "es" ? "Calle y número" : "Street & Number"
                      }
                      value={street}
                      error={fieldErrors.street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="Av. Presidente Masaryk 410"
                    />
                  </div>

                  {/* Billing Address Checkbox */}
                  <div className="mt-6 border-t border-[#E7E2DA] pt-5">
                    <label className="flex items-center gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={sameAsShipping}
                        onChange={(e) => setSameAsShipping(e.target.checked)}
                        className="h-4 w-4 accent-[#C67D53] rounded cursor-pointer"
                      />
                      <span className="text-xs font-medium text-[#1C1917]">
                        {locale === "es"
                          ? "Usar la misma dirección de envío para facturación"
                          : "Billing address is the same as shipping address"}
                      </span>
                    </label>

                    <AnimatePresence>
                      {!sameAsShipping && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-4 sm:grid-cols-2">
                            <div className="flex flex-col gap-1.5">
                              <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                                {locale === "es"
                                  ? "País (Facturación)"
                                  : "Billing Country"}
                              </label>
                              <select
                                value={billingCountry}
                                onChange={(e) =>
                                  handleBillingCountryChange(
                                    e.target.value as SupportedCountry
                                  )
                                }
                                className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917]"
                              >
                                <option value="MX">México</option>
                                <option value="US">United States</option>
                              </select>
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                                {locale === "es" ? "Estado" : "State"}
                              </label>
                              <select
                                value={billingState}
                                onChange={(e) =>
                                  handleBillingStateChange(e.target.value)
                                }
                                className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917]"
                              >
                                {billingGeo.states.map((st) => (
                                  <option key={st.name} value={st.name}>
                                    {st.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="flex flex-col gap-1.5">
                              <label className="text-xs font-medium uppercase tracking-[0.12em] text-[#78716C]">
                                {locale === "es" ? "Ciudad" : "City"}
                              </label>
                              <select
                                value={billingCity}
                                onChange={(e) => setBillingCity(e.target.value)}
                                className="h-11 rounded-xl border border-[#E7E2DA] bg-white px-3 text-sm text-[#1C1917]"
                              >
                                {billingStateObj.cities.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <Input
                              label={t.store.postalCode}
                              value={billingZip}
                              error={fieldErrors.billingZip}
                              onChange={(e) => setBillingZip(e.target.value)}
                              placeholder={billingGeo.zipPlaceholder}
                            />
                            <Input
                              label={
                                locale === "es"
                                  ? "Dirección fiscal"
                                  : "Billing Street"
                              }
                              value={billingStreet}
                              error={fieldErrors.billingStreet}
                              onChange={(e) => setBillingStreet(e.target.value)}
                            />
                            <Input
                              label={
                                locale === "es"
                                  ? "RFC / Tax ID (opcional)"
                                  : "Tax ID (optional)"
                              }
                              value={taxId}
                              onChange={(e) =>
                                setTaxId(e.target.value.toUpperCase())
                              }
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* 2. Luxury Payment Gateway */}
                <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm">
                  <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                    2. {t.checkout.paymentTitle}
                  </h2>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(
                      [
                        { id: "CARD", label: t.checkout.card, icon: CreditCard },
                        {
                          id: "TRANSFER",
                          label: t.checkout.transfer,
                          icon: Landmark,
                        },
                        { id: "COD", label: t.checkout.cod, icon: Banknote },
                      ] as const
                    ).map((method) => {
                      const Icon = method.icon;
                      const active = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className={cn(
                            "flex flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                            active
                              ? "border-[#1C1917] bg-[#1C1917] text-[#FAF8F5] shadow-md"
                              : "border-[#E7E2DA] bg-[#FAF8F5] text-[#1C1917] hover:border-[#C67D53]"
                          )}
                        >
                          <Icon
                            className={cn(
                              "h-5 w-5",
                              active ? "text-[#C67D53]" : "text-[#78716C]"
                            )}
                          />
                          <span className="text-xs font-semibold leading-snug">
                            {method.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod === "CARD" && (
                    <div className="mt-6 space-y-6">
                      <div className="mx-auto max-w-sm perspective-[1000px]">
                        <motion.div
                          animate={{ rotateY: isCvvFocused ? 180 : 0 }}
                          transition={{
                            duration: 0.55,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="relative h-48 w-full rounded-2xl bg-gradient-to-br from-[#1C1917] via-[#2C2623] to-[#C67D53]/80 p-6 text-[#FAF8F5] shadow-xl"
                          style={{ transformStyle: "preserve-3d" }}
                        >
                          {!isCvvFocused ? (
                            <div className="flex h-full flex-col justify-between">
                              <div className="flex items-center justify-between">
                                <div className="h-8 w-11 rounded-md bg-gradient-to-br from-amber-200 to-amber-500/80 opacity-90" />
                                <span className="font-mono text-xs font-semibold tracking-widest text-[#E7E2DA]">
                                  {detectCardBrand(cardNumber)}
                                </span>
                              </div>
                              <p className="font-mono text-lg sm:text-xl tracking-[0.18em]">
                                {cardNumber || "•••• •••• •••• ••••"}
                              </p>
                              <div className="flex items-end justify-between text-xs">
                                <div>
                                  <p className="text-[9px] uppercase tracking-widest text-[#E7E2DA]/60">
                                    {locale === "es" ? "Titular" : "Cardholder"}
                                  </p>
                                  <p className="mt-0.5 font-medium uppercase tracking-wider truncate max-w-[180px]">
                                    {cardHolder || "ATELIER CLIENT"}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-[9px] uppercase tracking-widest text-[#E7E2DA]/60">
                                    {locale === "es" ? "Expira" : "Expires"}
                                  </p>
                                  <p className="mt-0.5 font-mono">
                                    {cardExpiry || "MM/AA"}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div
                              className="flex h-full flex-col justify-between"
                              style={{ transform: "rotateY(180deg)" }}
                            >
                              <div className="-mx-6 mt-2 h-10 bg-black/75" />
                              <div className="flex items-center justify-end gap-3 rounded-lg bg-white/90 px-4 py-2 text-[#1C1917]">
                                <span className="text-[10px] uppercase tracking-wider text-[#78716C]">
                                  CVV
                                </span>
                                <span className="font-mono text-sm font-bold tracking-widest">
                                  {cardCvv || "•••"}
                                </span>
                              </div>
                              <p className="text-[10px] text-[#E7E2DA]/60 text-center">
                                ATELIER HOME PRIVATE PAY
                              </p>
                            </div>
                          )}
                        </motion.div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <Input
                            label={
                              locale === "es"
                                ? "Nombre en la tarjeta"
                                : "Cardholder Name"
                            }
                            value={cardHolder}
                            error={fieldErrors.cardHolder}
                            onChange={(e) =>
                              setCardHolder(e.target.value.toUpperCase())
                            }
                            placeholder="MATEO RIVERA"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Input
                            label={
                              locale === "es"
                                ? "Número de tarjeta"
                                : "Card Number"
                            }
                            value={cardNumber}
                            error={fieldErrors.cardNumber}
                            onChange={(e) =>
                              setCardNumber(formatCardNumber(e.target.value))
                            }
                            placeholder="4242 4242 4242 4242"
                            leftIcon={<CreditCard className="h-4 w-4" />}
                          />
                        </div>
                        <Input
                          label={
                            locale === "es"
                              ? "Vencimiento (MM/AA)"
                              : "Expiry (MM/YY)"
                          }
                          value={cardExpiry}
                          error={fieldErrors.cardExpiry}
                          onChange={(e) =>
                            setCardExpiry(formatExpiry(e.target.value))
                          }
                          placeholder="08/29"
                        />
                        <Input
                          label="CVV"
                          type="password"
                          maxLength={4}
                          value={cardCvv}
                          error={fieldErrors.cardCvv}
                          onFocus={() => setIsCvvFocused(true)}
                          onBlur={() => setIsCvvFocused(false)}
                          onChange={(e) =>
                            setCardCvv(
                              e.target.value.replace(/\D/g, "").slice(0, 4)
                            )
                          }
                          placeholder="123"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === "TRANSFER" && (
                    <div className="mt-6 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 space-y-3 text-xs">
                      <p className="font-semibold uppercase tracking-wider text-[#C67D53]">
                        {locale === "es"
                          ? "Datos para Transferencia SPEI"
                          : "Wire Transfer Details"}
                      </p>
                      <div className="flex items-center justify-between rounded-xl bg-white p-3 border border-[#E7E2DA]">
                        <div>
                          <p className="text-[#78716C]">CLABE Interbancaria</p>
                          <p className="font-mono text-sm font-semibold text-[#1C1917]">
                            0121 8000 1928 3746 55
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyClabe}
                          className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-3 py-1.5 text-[11px] font-semibold text-white cursor-pointer hover:bg-[#C67D53]"
                        >
                          <Copy className="h-3 w-3" />
                          {locale === "es" ? "Copiar" : "Copy"}
                        </button>
                      </div>
                    </div>
                  )}

                  {paymentMethod === "COD" && (
                    <div className="mt-6 rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 text-xs text-[#78716C]">
                      {locale === "es"
                        ? "Pagarás al momento de recibir tus muebles con nuestro equipo White-Glove (efectivo o terminal móvil)."
                        : "Pay upon White-Glove delivery via cash or mobile card terminal."}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Summary */}
              <div className="lg:col-span-5">
                <div className="sticky top-28 rounded-3xl border border-[#E7E2DA] bg-white p-6 sm:p-8 shadow-sm">
                  <h2 className="font-serif text-xl font-medium text-[#1C1917]">
                    {t.checkout.summaryTitle}
                  </h2>

                  <div className="mt-5 space-y-4 max-h-72 overflow-y-auto pr-1">
                    {resolvedItems.map((item) => (
                      <div
                        key={`${item.productId}-${item.variantId}`}
                        className="flex items-center gap-3"
                      >
                        <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-[#E7E2DA]">
                          <Image
                            src={item.variant?.image || item.product.images[0]}
                            alt={localize(item.product.name)}
                            fill
                            unoptimized={(
                              item.variant?.image || item.product.images[0]
                            ).startsWith("data:")}
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[#1C1917]">
                            {localize(item.product.name)}
                          </p>
                          <p className="text-xs text-[#78716C]">
                            {item.variant ? localize(item.variant.name) : ""} ×{" "}
                            {item.quantity}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-[#1C1917]">
                          {formatPrice(
                            item.product.price * item.quantity,
                            locale
                          )}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 space-y-2 border-t border-[#E7E2DA] pt-4 text-xs">
                    <div className="flex justify-between text-[#78716C]">
                      <span>{t.cart.subtotal}</span>
                      <span className="font-medium text-[#1C1917]">
                        {formatPrice(subtotal, locale)}
                      </span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-[#C67D53]">
                        <span>
                          {t.cart.discount} ({couponCode})
                        </span>
                        <span>-{formatPrice(discount, locale)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#78716C]">
                      <span>{t.cart.shipping}</span>
                      <span className="font-medium text-[#1C1917]">
                        {shipping === 0
                          ? t.cart.free
                          : formatPrice(shipping, locale)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#E7E2DA] pt-3 text-lg font-semibold text-[#1C1917]">
                      <span>{t.cart.total}</span>
                      <span>{formatPrice(total, locale)}</span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="terracotta"
                    size="lg"
                    isLoading={isProcessing}
                    className="mt-6 w-full"
                  >
                    <Lock className="h-4 w-4" />
                    {isProcessing
                      ? locale === "es"
                        ? "Autorizando pago..."
                        : "Authorizing payment..."
                      : t.checkout.placeOrder}
                  </Button>
                </div>
              </div>
            </form>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
